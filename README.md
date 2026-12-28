# City maps

Static, offline-capable city maps. Places live in `places.json` (coordinates are WGS-84, as in OpenStreetMap).

After editing any app file or `places.json`: `python3 tools/build_sw.py`, then commit and push.

Each place: `day`, `status` (ok/check/closed), optional `maybe`, `area`, and `osm` (the OpenStreetMap object it is pinned to; `python3 tools/fill_coords.py` fills lat/lng). No `osm` means no pin.

Add a city's map and metro data: `python3 tools/build_city.py <id> W,S,E,N`, then add it to `places.json`.

`stays.json` is private, ignored by git, and loaded on the phone with "Import my stays":

    {"stays": [{"city": "beijing", "name": "Hotel", "localName": "酒店名", "address": "地址", "lat": 39.9, "lng": 116.4, "notes": ""}]}

Credits: map data © OpenStreetMap contributors (ODbL); basemap tiles and styles by Protomaps; MapLibre GL JS; PMTiles; Noto Sans (OFL).
