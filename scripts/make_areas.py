#!/usr/bin/env python3
"""Build areas.json: soft outlines (or highlighted streets) for area entries in places.json.

An area is either an OpenStreetMap boundary, or traced along bounding streets:
corners are street intersections and each edge follows its street.
Reads raw/<city>-areas-osm.json (Overpass: named highways with "out geom", bars and cafes).
"""
import json, math, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
M = 111320

# corner: ("street a", "street b") or a (lat, lng) traced from where bars and cafes cluster.
# edge i runs from corner i to corner i+1 along edges[i] (None = straight).
SPEC = {
    "seoul": {
        "euljiro": dict(corners=[("청계천로", "삼일대로"), ("청계천로", "창경궁로"), ("마른내로", "창경궁로"), ("마른내로", "삼일대로")],
                        edges=["청계천로", "창경궁로", "마른내로", "삼일대로"]),
        "yeonnam": dict(corners=[("양화로", "연희로"), ("양화로", "동교로"), ("동교로", "성미산로"), ("성미산로", "연희로")],
                        edges=["양화로", "동교로", "성미산로", "연희로"]),
        "seochon": dict(corners=[("사직로", "필운대로"), ("필운대로", "옥인길"), (37.5822, 126.9718), (37.5822, 126.9736), (37.5760, 126.9736)],
                        edges=["필운대로", None, None, None, "사직로"]),
        "seongsu": dict(corners=[("성수일로", "아차산로"), ("아차산로", "동일로"), (37.5402, 127.0615), (37.5402, 127.0500)],
                        edges=["아차산로", None, None, "성수일로"]),
        "ikseon": dict(boundary=8063748),
    }
}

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
    if d > 60:
        raise SystemExit(f"{c}: streets are {d:.0f} m apart, not an intersection")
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

def main():
    data = json.loads((ROOT / "places.json").read_text())
    features = []
    for city, areas in SPEC.items():
        els = json.loads((ROOT / "raw" / f"{city}-areas-osm.json").read_text())["elements"]
        streets, venues = {}, []
        for e in els:
            t = e.get("tags", {})
            if e["type"] == "way" and "highway" in t and "geometry" in e:
                streets.setdefault(t.get("name"), []).extend(dense([(g["lat"], g["lon"]) for g in e["geometry"]]))
            if "amenity" in t:
                if "lat" in e:
                    venues.append((e["lat"], e["lon"]))
                elif "bounds" in e:
                    venues.append((e["bounds"]["minlat"], e["bounds"]["minlon"]))
        places = {p["id"]: p for c in data["cities"] if c["id"] == city for p in c["places"]}
        for pid, spec in areas.items():
            p = places[pid]
            if "boundary" in spec:
                rel = next(e for e in els if e["type"] == "relation" and e["id"] == spec["boundary"])
                parts = [[(g["lat"], g["lon"]) for g in m["geometry"]] for m in rel["members"] if m.get("role") == "outer"]
                ring = parts.pop(0)
                while parts:  # join the boundary ways end to end
                    i = next(i for i, w in enumerate(parts) if ring[-1] in (w[0], w[-1]))
                    w = parts.pop(i)
                    ring += (w if w[0] == ring[-1] else w[::-1])[1:]
                approx = False
            else:
                cs = [corner(streets, c) for c in spec["corners"]]
                ring = []
                for i, c in enumerate(cs):
                    nxt = cs[(i + 1) % len(cs)]
                    ring.append(c)
                    if spec["edges"][i]:
                        ring += along(streets[spec["edges"][i]], c, nxt)
                ring.append(cs[0])
                approx = True
            centre = (sum(q[0] for q in ring[:-1]) / (len(ring) - 1), sum(q[1] for q in ring[:-1]) / (len(ring) - 1))
            lons, lats = [q[1] for q in ring], [q[0] for q in ring]
            props = {"id": pid, "city": city, "night": bool(p.get("night")), "approx": approx,
                     "local": p["local"].replace(" LP바", ""), "en": p["name"].split(" (")[0].replace(" bars", "")}
            features.append({"type": "Feature", "properties": props, "bbox": [min(lons), min(lats), max(lons), max(lats)],
                             "geometry": {"type": "Polygon", "coordinates": [[[round(q[1], 6), round(q[0], 6)] for q in ring]]}})
            features.append({"type": "Feature", "properties": {**props, "label": True},
                             "geometry": {"type": "Point", "coordinates": [round(centre[1], 6), round(centre[0], 6)]}})
            n = sum(inside(v, ring) for v in venues)
            print(f"{city}/{pid}: {len(ring)} points, {max(lons) - min(lons):.4f} x {max(lats) - min(lats):.4f} deg, {n} bars and cafes inside, approximate={approx}")
    (ROOT / "areas.json").write_text(json.dumps({"type": "FeatureCollection", "features": features}, ensure_ascii=False, separators=(",", ":")))

if __name__ == "__main__":
    main()
