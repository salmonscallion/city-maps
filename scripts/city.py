#!/usr/bin/env python3
"""Build one city from scripts/cities.json and its entries in places.json.

Usage: python3 scripts/city.py <id> [...]
       python3 scripts/city.py <id> --find "name" [...]   (look up OpenStreetMap ids)
Tiles are only re-extracted when the boxes change; every Overpass answer is cached in raw/cache/.
Needs: pmtiles (brew install pmtiles) and curl.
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
