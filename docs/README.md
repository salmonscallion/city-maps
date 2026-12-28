# City maps

Offline-capable city maps, published with GitHub Pages: https://salmonscallion.github.io/city-maps/

    index.html app.js style.css sw.js places.json areas.json essentials.json   the site
    data/ fonts/ vendor/ icons/                     map tiles, metro, libraries
    scripts/   build and geocoding
    private/   bookings and stays (git ignores it)
    raw/       downloads and intermediate files (git ignores it)

## Run it locally

    npx -y http-server . -a 127.0.0.1 -p 8765 -c-1

Then open http://127.0.0.1:8765. Keep `-a 127.0.0.1`: without it, other devices on the network could read `private/`.

## Add a place

1. Add an entry to `places.json` with `id`, `cat`, `local`, `roman`, `name`, `day`, `address`, `why`, `source`, `status` (ok, check or closed) and, if it is on OpenStreetMap, `osm` (such as `way/123`). Optional: `hours`, `statusNote`, `maybe`, `area`.
2. Find the OpenStreetMap id: `python3 scripts/city.py <city> --find "name"`.
3. Rebuild the city (below), which sets `lat` and `lng`. Without `osm` the place is listed with no pin.

## Rebuild a city

    python3 scripts/city.py beijing

Map boxes are in `scripts/cities.json`; neighbourhood outlines and their text are edited by hand in `areas.json`, emergency numbers and phrases in `essentials.json`; the script header explains them. It needs `brew install pmtiles`, re-extracts tiles only when the boxes change, caches OpenStreetMap answers in `raw/cache/` (delete a file there to ask again) and raises the city's version when its data changes.

The map style is `vendor/basemap-layers.json`, made by `scripts/make_style.mjs` (needs `npm install @protomaps/basemaps@5`).

## Publish

    python3 scripts/publish.py "what changed"

It rebuilds the service worker, checks for private data, commits, pushes and checks every file on the live site.

## Stays

`private/stays.json` is never published. Send it to a device (AirDrop on iPhone), open the site and tap "Import my stays". It stays on that device until "Remove stays". On localhost the site reads the file directly.

## Credits

Map data © OpenStreetMap contributors (ODbL). Basemap by Protomaps. MapLibre GL JS, PMTiles, Noto Sans (OFL). Icons from Lucide (ISC).
