#!/usr/bin/env python3
"""Build offline data for one city: data/<id>.pmtiles and data/<id>-metro.json.

Usage: python3 scripts/build_city.py <id> W,S,E,N [W,S,E,N ...] [--date YYYYMMDD] [--metro-only]
Extra boxes are for outlying sights (map tiles only get bigger where needed).
Needs: pmtiles (brew install pmtiles) and curl.
"""
import argparse, collections, datetime, json, pathlib, subprocess, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
UA = "city-map-builder/1.0"

def overpass(query):
    out = subprocess.check_output(["curl", "-sf", "-A", UA, "--data-urlencode", "data=" + query,
                                   "https://overpass-api.de/api/interpreter"])
    return json.loads(out)["elements"]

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
    els = overpass(f"[out:json][timeout:180];({boxes_q});out tags center;")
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

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("city")
    ap.add_argument("bbox", nargs="+")
    ap.add_argument("--date", default=(datetime.date.today() - datetime.timedelta(days=1)).strftime("%Y%m%d"))
    ap.add_argument("--metro-only", action="store_true")
    a = ap.parse_args()
    boxes = [[float(v) for v in b.split(",")] for b in a.bbox]
    (ROOT / "data").mkdir(exist_ok=True)
    if not a.metro_only:
        region = {"type": "MultiPolygon", "coordinates":
                  [[[[w, s], [e, s], [e, n], [w, n], [w, s]]] for w, s, e, n in boxes]}
        with tempfile.NamedTemporaryFile("w", suffix=".geojson") as f:
            json.dump(region, f)
            f.flush()
            subprocess.run(["pmtiles", "extract", f"https://build.protomaps.com/{a.date}.pmtiles",
                            str(ROOT / "data" / f"{a.city}.pmtiles"), f"--region={f.name}", "--maxzoom=15", "--quiet"],
                           check=True)
    fc = metro(boxes)
    fc["features"] += extras(boxes, [f for f in fc["features"] if f["geometry"]["type"] == "Point"])
    path = ROOT / "data" / f"{a.city}-metro.json"
    path.write_text(json.dumps(fc, ensure_ascii=False, separators=(",", ":")))
    pts = sum("name" in f["properties"] for f in fc["features"])
    print(f"{path.name}: {len(fc['features'])} features, {pts} stations")

if __name__ == "__main__":
    main()
