#!/usr/bin/env python3
"""Set lat/lng in places.json from each entry's "osm" id (e.g. "way/123"). Entries without one get no pin."""
import json, pathlib, subprocess, time

P = pathlib.Path(__file__).resolve().parent.parent / "places.json"
data = json.loads(P.read_text())
todo = [p for c in data["cities"] for p in c["places"] if p.get("osm") and p.get("lat") is None]
for i in range(0, len(todo), 40):
    batch = todo[i:i + 40]
    ids = ",".join(p["osm"][0].upper() + p["osm"].split("/")[1] for p in batch)
    out = subprocess.check_output(["curl", "-sf", "-A", "city-map-builder/1.0",
                                   "https://nominatim.openstreetmap.org/lookup?format=jsonv2&osm_ids=" + ids])
    found = {f"{r['osm_type']}/{r['osm_id']}": r for r in json.loads(out)}
    for p in batch:
        r = found.get(p["osm"])
        if r:
            p["lat"], p["lng"] = round(float(r["lat"]), 6), round(float(r["lon"]), 6)
        else:
            print("NOT FOUND", p["id"], p["osm"])
    time.sleep(1.2)
lines = []
for c in data["cities"]:
    head = {k: v for k, v in c.items() if k not in ("places", "eat")}
    body = ",\n".join("    " + json.dumps(p, ensure_ascii=False) for p in c["places"])
    eat = ",\n".join("    " + json.dumps(p, ensure_ascii=False) for p in c.get("eat", []))
    lines.append("  " + json.dumps(head, ensure_ascii=False)[:-1] + ',\n   "eat": [\n' + eat + '\n   ],\n   "places": [\n' + body + "\n   ]}")
P.write_text('{"cities": [\n' + ",\n".join(lines) + "\n]}\n")
print(len(todo), "looked up")
