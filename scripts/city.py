#!/usr/bin/env python3
"""Build one city from scripts/cities.json and its entries in places.json.

Usage: python3 scripts/city.py <id> [...]
       python3 scripts/city.py <id> --find "name" [...]   (look up OpenStreetMap ids)
Tiles are only re-extracted when the boxes change; every Overpass answer is cached in raw/cache/.
Needs: pmtiles (brew install pmtiles) and curl.

Areas (in cities.json) are one of:
  {"street": "name"}                      a highlighted line ("box": [s,w,n,e] to clip it)
  {"boundary": "way/1" or "relation/2"}   an OpenStreetMap outline
  {"corners": [...], "edges": [...]}      traced: corners are two street names or [lat, lng]
"""
import collections, hashlib, json, math, pathlib, subprocess, sys, tempfile, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "raw" / "cache"
STATE = ROOT / "raw" / "build-state.json"
UA = "city-map-builder/1.0"
DATE = "20261228"  # Protomaps daily build
M = 111320
MIRRORS = ["https://overpass-api.de/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
           "https://overpass.kumi.systems/api/interpreter"]

def overpass(query, essential=True):
    """Two quick tries. A non-essential query that fails returns nothing."""
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / (hashlib.sha1(query.encode()).hexdigest()[:16] + ".json")
    if not path.exists():
        for attempt in range(2):
            r = subprocess.run(["curl", "-sf", "-m", "45", "-A", UA, "--data-urlencode", "data=" + query,
                                MIRRORS[attempt % len(MIRRORS)]], capture_output=True)
            if r.returncode == 0 and b'"elements"' in r.stdout and b"runtime error" not in r.stdout:
                path.write_bytes(r.stdout)
                break
            time.sleep(3)
        else:
            if essential:
                raise SystemExit("Overpass did not answer: " + query[:200])
            print("  skipped a lookup:", query[:100])
            return []
    return json.loads(path.read_text())["elements"]

def metro(boxes):
    sel = "".join(f'rel["type"="route"]["route"~"^(subway|light_rail|monorail)$"]({s},{w},{n},{e});'
                  f'rel["type"="route"]["route"="train"]["service"="commuter"]["network"="수도권 전철"]({s},{w},{n},{e});'
                  for w, s, e, n in boxes)
    els = overpass(f"""[out:json][timeout:180];
({sel})->.routes;.routes out body;
way(r.routes);out geom;
node(r.routes);out body;""")
    ways = {x["id"]: x for x in els if x["type"] == "way"}
    nodes = {x["id"]: x for x in els if x["type"] == "node"}
    lines, seen = [], set()
    stops = collections.defaultdict(lambda: {"pts": [], "colors": [], "en": ""})
    for r in (x for x in els if x["type"] == "relation"):
        t = r.get("tags", {})
        color = t.get("colour") or t.get("color") or "#777777"
        for m in r["members"]:
            role = m.get("role", "")
            if m["type"] == "way" and not role.startswith("platform") and m["ref"] in ways:
                if (m["ref"], color) in seen:
                    continue
                seen.add((m["ref"], color))
                g = ways[m["ref"]].get("geometry", [])
                lines.append({"type": "Feature", "properties": {"color": color, "ref": t.get("ref", "")},
                              "geometry": {"type": "LineString",
                                           "coordinates": [[round(p["lon"], 5), round(p["lat"], 5)] for p in g]}})
            elif m["type"] == "node" and role.startswith("stop") and m["ref"] in nodes:
                node = nodes[m["ref"]]
                nt = node.get("tags", {})
                if not nt.get("name"):
                    continue
                st = stops[nt["name"]]
                st["pts"].append((node["lon"], node["lat"]))
                st["en"] = st["en"] or nt.get("name:en", "")
                if color not in st["colors"]:
                    st["colors"].append(color)
    stations = []
    for name, st in stops.items():
        lon = sum(p[0] for p in st["pts"]) / len(st["pts"])
        lat = sum(p[1] for p in st["pts"]) / len(st["pts"])
        stations.append({"type": "Feature",
                         "properties": {"name": name, "en": st["en"], "color": st["colors"][0],
                                        "interchange": len(st["colors"]) > 1},
                         "geometry": {"type": "Point", "coordinates": [round(lon, 5), round(lat, 5)]}})
    return {"type": "FeatureCollection", "features": lines + stations}

def extras(boxes, stations):
    """Station exit numbers, district names and missing English station names."""
    boxes_q = "".join(f'node["railway"="subway_entrance"]["ref"]({s},{w},{n},{e});'
                      f'node["railway"="station"]["name:en"]({s},{w},{n},{e});'
                      f'rel["boundary"="administrative"]["admin_level"="6"]({s},{w},{n},{e});' for w, s, e, n in boxes)
    els = overpass(f"[out:json][timeout:180];({boxes_q});out tags center;", essential=False)
    english = {x["tags"]["name"].removesuffix("역"): x["tags"]["name:en"] for x in els
               if x["type"] == "node" and x.get("tags", {}).get("railway") == "station" and x["tags"].get("name")}
    for f in stations:
        p = f["properties"]
        p["en"] = p["en"] or english.get(p["name"].removesuffix("역"), "")
    out = []
    for x in els:
        t = x.get("tags", {})
        at = x.get("center", x)
        if t.get("railway") == "subway_entrance":
            props = {"exit": t["ref"]}
        elif x["type"] == "relation" and t.get("name"):
            props = {"district": t["name"], "en": t.get("name:en", "")}
        else:
            continue
        out.append({"type": "Feature", "properties": props,
                    "geometry": {"type": "Point", "coordinates": [round(at["lon"], 5), round(at["lat"], 5)]}})
    return out

def xy(p):
    return (p[1] * M * math.cos(math.radians(37)), p[0] * M)

def dist(a, b):
    (ax, ay), (bx, by) = xy(a), xy(b)
    return math.hypot(ax - bx, ay - by)

def dense(way):
    out = []
    for a, b in zip(way, way[1:]):
        n = max(1, int(dist(a, b) / 10))
        out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
    return out + way[-1:]

def corner(streets, c):
    if not isinstance(c[0], str):
        return c
    d, a, b = min((dist(p, q), p, q) for p in streets[c[0]] for q in streets[c[1]])
    return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)

def along(points, a, b, step=110):
    """Street vertices between a and b, averaged per step so dual carriageways stay one line."""
    (ax, ay), (bx, by) = xy(a), xy(b)
    length2 = (bx - ax) ** 2 + (by - ay) ** 2
    bins = {}
    for p in points:
        px, py = xy(p)
        t = ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / length2
        off = abs((px - ax) * (by - ay) - (py - ay) * (bx - ax)) / math.sqrt(length2)
        if 0.03 < t < 0.97 and off < min(120, 0.2 * math.sqrt(length2)):
            bins.setdefault(int(t * math.sqrt(length2) / step), []).append(p)
    return [(sum(p[0] for p in v) / len(v), sum(p[1] for p in v) / len(v)) for _, v in sorted(bins.items())]

def inside(p, ring):
    y, x = p
    hit = False
    for (y1, x1), (y2, x2) in zip(ring, ring[1:]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) / (y2 - y1) * (x2 - x1):
            hit = not hit
    return hit


def ll(p):
    return [round(p[1], 6), round(p[0], 6)]

def elements(ids):
    """OSM objects by "way/123" id, with full geometry."""
    if not ids:
        return {}
    kind = {"node": "node", "way": "way", "relation": "rel"}
    q = "".join(f"{kind[i.split('/')[0]]}({i.split('/')[1]});" for i in sorted(ids))
    return {f"{e['type']}/{e['id']}": e for e in overpass(f"[out:json][timeout:180];({q});out geom;", essential=False)}

def centre_of(e):
    if "lat" in e:
        return e["lat"], e["lon"]
    b = e["bounds"]
    return (b["minlat"] + b["maxlat"]) / 2, (b["minlon"] + b["maxlon"]) / 2

def join(parts):
    """Join way geometries end to end into one ring."""
    ring = parts.pop(0)
    while parts:
        i = next((i for i, w in enumerate(parts) if ring[-1] in (w[0], w[-1])), None)
        if i is None:
            break
        w = parts.pop(i)
        ring += (w if w[0] == ring[-1] else w[::-1])[1:]
    return ring

def buffer(line, r=45):
    """Rectangles around a street, so places beside it count as inside."""
    out = []
    for a, b in zip(line, line[1:]):
        (ax, ay), (bx, by) = xy(a), xy(b)
        n = math.hypot(bx - ax, by - ay) or 1
        ux, uy = (bx - ax) / n * r, (by - ay) / n * r
        k = math.cos(math.radians(a[0]))
        def at(p, dx, dy):
            return [round(p[1] + dx / (M * k), 6), round(p[0] + dy / M, 6)]
        ring = [at(a, -ux - uy, -uy + ux), at(b, ux - uy, uy + ux), at(b, ux + uy, uy - ux), at(a, -ux + uy, -uy - ux)]
        out.append([ring + ring[:1]])
    return out

def build_areas(cid, conf, places):
    specs = conf["areas"]
    if not specs:
        return []
    ways = []
    for pid, spec in specs.items():
        if "boundary" in spec:
            continue
        p = places[pid]
        names = spec["street"].split("|") if "street" in spec else sorted(
            {n for c in spec["corners"] if isinstance(c[0], str) for n in c} | {e for e in spec["edges"] if e})
        box = spec.get("box") or [p["lat"] - 0.012, p["lng"] - 0.015, p["lat"] + 0.012, p["lng"] + 0.015]
        pattern = "|".join(names)
        if pattern:  # traced-by-coordinates areas need no streets
            ways.append(f'way["highway"]["name"~"^({pattern})( |$)"]({",".join(f"{v:.4f}" for v in box)});')
    streets = {}
    if ways:
        for e in overpass(f"[out:json][timeout:180];({''.join(ways)});out geom;", essential=False):
            streets.setdefault(e["tags"]["name"].split(" ")[0] if cid == "hongkong" else e["tags"]["name"], []).append(
                [(g["lat"], g["lon"]) for g in e["geometry"]])
    found = elements([s["boundary"] for s in specs.values() if "boundary" in s])
    out = []
    for pid, spec in specs.items():
        p = places[pid]
        if "boundary" in spec and spec["boundary"] not in found:
            continue
        approx, zone = False, None
        if "street" in spec:
            lines = [w for n in spec["street"].split("|") for w in streets.get(n, [])]
            if not lines:
                print(f"  area {pid}: no such street, left as a pin")
                continue
            geometry = {"type": "MultiLineString", "coordinates": [[ll(q) for q in w] for w in lines]}
            zone = [poly for w in lines for poly in buffer(w)]
            pts = [q for w in lines for q in w]
            label = min(pts, key=lambda q: dist(q, (sum(a for a, _ in pts) / len(pts), sum(b for _, b in pts) / len(pts))))
        else:
            if "boundary" in spec:
                e = found[spec["boundary"]]
                if e["type"] == "way":
                    ring = [(g["lat"], g["lon"]) for g in e["geometry"]]
                else:
                    ring = join([[(g["lat"], g["lon"]) for g in m["geometry"]] for m in e["members"] if m.get("role") == "outer"])
                if ring[0] != ring[-1]:
                    raise SystemExit(f"{cid}/{pid}: boundary is not closed")
            else:
                dense_streets = {k: [q for w in v for q in dense(w)] for k, v in streets.items()}
                cs = [corner(dense_streets, c) for c in spec["corners"]]
                ring = []
                for i, c in enumerate(cs):
                    ring.append(c)
                    if spec["edges"][i]:
                        ring += along(dense_streets[spec["edges"][i]], c, cs[(i + 1) % len(cs)])
                ring.append(cs[0])
                approx = True
            geometry = {"type": "Polygon", "coordinates": [[ll(q) for q in ring]]}
            pts = ring
            label = (sum(q[0] for q in ring[:-1]) / (len(ring) - 1), sum(q[1] for q in ring[:-1]) / (len(ring) - 1))
        lons, lats = [q[1] for q in pts], [q[0] for q in pts]
        props = {"id": pid, "city": cid, "night": bool(p.get("night")), "approx": approx, "local": p.get("label") or p["local"],
                 "en": p.get("labelEn") or p["name"].split(" (")[0]}
        out.append({"type": "Feature", "properties": props, "bbox": [min(lons), min(lats), max(lons), max(lats)], "geometry": geometry})
        out.append({"type": "Feature", "properties": {**props, "label": True}, "geometry": {"type": "Point", "coordinates": ll(label)}})
        if zone:
            out.append({"type": "Feature", "properties": {"id": pid, "city": cid, "zone": True},
                        "geometry": {"type": "MultiPolygon", "coordinates": zone}})
        print(f"  area {pid}: {geometry['type']}, {max(lons) - min(lons):.4f} x {max(lats) - min(lats):.4f} deg, approximate={approx}")
    return out

def write_places(data):
    cities = []
    for c in data["cities"]:
        meta = {k: v for k, v in c.items() if k not in ("places", "eat")}
        body = ",\n".join("    " + json.dumps(p, ensure_ascii=False) for p in c["places"])
        eat = ",\n".join("    " + json.dumps(p, ensure_ascii=False) for p in c.get("eat", []))
        cities.append("  " + json.dumps(meta, ensure_ascii=False)[:-1] + ',\n   "eat": [\n' + eat + '\n   ],\n   "places": [\n' + body + "\n   ]}")
    (ROOT / "places.json").write_text('{"cities": [\n' + ",\n".join(cities) + "\n]}\n")

def find(cid, names):
    """Print OpenStreetMap objects in the city whose name contains any of the given names."""
    conf = json.loads((ROOT / "scripts" / "cities.json").read_text())[cid]
    pattern = "|".join(names)
    q = "".join(f'nwr[~"^(name|name:en|name:zh|alt_name|old_name)$"~"{pattern}",i]({s},{w},{n},{e});' for w, s, e, n in conf["boxes"])
    for name in names:
        hits = [e for e in overpass(f"[out:json][timeout:180];({q});out center tags;")
                if any(name.lower() in str(v).lower() for k, v in e.get("tags", {}).items() if k.split(":")[0] in ("name", "alt_name", "old_name"))]
        # streets and stops repeat: keep a few of each, real places first
        hits.sort(key=lambda e: ("highway" in e["tags"], e["tags"].get("name") != name, e["type"] != "way"))
        print("##", name, len(hits))
        for e in hits[:5]:
            t = e["tags"]
            at = e.get("center", e)
            kind = next((f"{k}={t[k]}" for k in ("amenity", "tourism", "shop", "historic", "leisure", "highway", "place", "building", "railway", "landuse") if k in t), "")
            addr = " ".join(t.get(k, "") for k in ("addr:street", "addr:housenumber")).strip()
            print(f"   {e['type']}/{e['id']} {at['lat']:.5f},{at['lon']:.5f} {t.get('name', '')} | {t.get('name:en', '')} | {kind} | {addr} | {t.get('opening_hours', '')}")

def build(cid):
    conf = json.loads((ROOT / "scripts" / "cities.json").read_text())[cid]
    data = json.loads((ROOT / "places.json").read_text())
    city = next(c for c in data["cities"] if c["id"] == cid)
    state = json.loads(STATE.read_text()) if STATE.exists() else {}
    st = state.get(cid, {})
    boxes = conf["boxes"]
    tiles = ROOT / "data" / f"{cid}.pmtiles"
    if not tiles.exists() or st.get("boxes") != boxes:
        region = {"type": "MultiPolygon", "coordinates": [[[[w, s], [e, s], [e, n], [w, n], [w, s]]] for w, s, e, n in boxes]}
        with tempfile.NamedTemporaryFile("w", suffix=".geojson") as f:
            json.dump(region, f)
            f.flush()
            subprocess.run(["pmtiles", "extract", f"https://build.protomaps.com/{DATE}.pmtiles", str(tiles),
                            f"--region={f.name}", "--maxzoom=15", "--quiet"], check=True)
    fc = metro(boxes)
    fc["features"] += extras(boxes, [f for f in fc["features"] if f["geometry"]["type"] == "Point"])
    (ROOT / "data" / f"{cid}-metro.json").write_text(json.dumps(fc, ensure_ascii=False, separators=(",", ":")))

    found = elements({p["osm"] for p in city["places"] if p.get("osm") and p.get("lat") is None})
    near = {p["near"] for p in city["places"] if p.get("near") and p.get("lat") is None}
    if near:
        pattern = "|".join(sorted(near))
        q = "".join(f'way["highway"]["name"~"^({pattern})"]({a},{b},{c},{d});way["leisure"="park"]["name"~"^({pattern})"]({a},{b},{c},{d});'
                    for b, a, d, c in boxes[:1])
        hits = overpass(f"[out:json][timeout:180];({q});out center tags;", essential=False)
        for p in city["places"]:
            match = [e for e in hits if p.get("near") and e["tags"]["name"].startswith(p["near"])]
            if match and p.get("lat") is None:
                at = match[len(match) // 2].get("center", match[len(match) // 2])
                p["lat"], p["lng"] = round(at["lat"] + p.pop("nudge", 0), 6), round(at["lon"], 6)
                p["approx"] = True
    for p in city["places"]:
        if p.get("lat") is None:
            if p.get("osm") in found:
                p["lat"], p["lng"] = (round(v, 6) for v in centre_of(found[p["osm"]]))
            else:
                p["lat"] = p["lng"] = None

    areas = build_areas(cid, conf, {p["id"]: p for p in city["places"]})
    path = ROOT / "areas.json"
    old = json.loads(path.read_text())["features"] if path.exists() else []
    path.write_text(json.dumps({"type": "FeatureCollection", "features": [f for f in old if f["properties"]["city"] != cid] + areas},
                               ensure_ascii=False, separators=(",", ":")))

    size = tiles.stat().st_size + (ROOT / "data" / f"{cid}-metro.json").stat().st_size
    digest = hashlib.sha1(tiles.read_bytes() + (ROOT / "data" / f"{cid}-metro.json").read_bytes()).hexdigest()
    v = st.get("v", city.get("v", 0))
    if st.get("digest") != digest:
        v += 1
    state[cid] = {"boxes": boxes, "digest": digest, "v": v}
    STATE.write_text(json.dumps(state, indent=1))
    for k in ("name", "local", "tz", "center", "zoom", "bounds", "maps", "tileName"):
        if k in conf:
            city[k] = conf[k]
    city["mb"], city["v"] = round(size / 1e6), v
    write_places(data)

    pinned = [p for p in city["places"] if p.get("lat") is not None]
    outside = [p["id"] for p in pinned if not any(w <= p["lng"] <= e and s <= p["lat"] <= n for w, s, e, n in boxes)]
    print(f"{cid}: {size / 1e6:.1f} MB, {len(pinned)} pins, no pin {[p['id'] for p in city['places'] if p.get('lat') is None]}, "
          f"check first {[p['id'] for p in city['places'] if p.get('status') == 'check']}, outside map {outside}")
    if size > 60e6:
        raise SystemExit("over 60 MB: ask before publishing")

if __name__ == "__main__":
    if "--find" in sys.argv:
        find(sys.argv[1], sys.argv[3:])
    else:
        for cid in sys.argv[1:]:
            build(cid)
