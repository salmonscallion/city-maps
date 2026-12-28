# City maps

Offline-capable city maps, published with GitHub Pages: https://salmonscallion.github.io/city-maps/

    index.html app.js style.css sw.js places.json   the site
    data/ fonts/ vendor/ icons/                     map tiles, metro, libraries
    scripts/   build and geocoding
    private/   bookings and stays (git ignores it)
    raw/       downloads and intermediate files (git ignores it)

## Run it locally

    npx -y http-server . -a 127.0.0.1 -p 8765 -c-1

Then open http://127.0.0.1:8765. Keep `-a 127.0.0.1`: without it, other devices on the network could read `private/`.

## Add a place

1. Add an entry to `places.json` with `id`, `cat`, `local`, `roman`, `name`, `day`, `address`, `why`, `source`, `status` (ok, check or closed) and, if it is on OpenStreetMap, `osm` (such as `way/123`). Optional: `hours`, `statusNote`, `maybe`, `area`.
2. Find the OpenStreetMap id: `python3 scripts/geocode.py W,N,E,S "name"`.
3. `python3 scripts/fill_coords.py` sets `lat` and `lng`. Without `osm` the place is listed with no pin.

## Rebuild a city

    python3 scripts/build_city.py seoul 126.86,37.48,127.09,37.61

Needs `brew install pmtiles`. Extra boxes can follow for outlying sights. Then raise that city's `v` in `places.json`, so devices are asked to download it again.

The map style is `vendor/basemap-layers.json`, made by `scripts/make_style.mjs` (needs `npm install @protomaps/basemaps@5`).

## Area outlines

Add the area to `scripts/make_areas.py` (bounding streets, or an OpenStreetMap boundary), save the streets and bars for it to `raw/<city>-areas-osm.json` with Overpass, then run `python3 scripts/make_areas.py`. It writes `areas.json`.

## Publish

    python3 scripts/build_sw.py
    python3 scripts/check_private.py
    git add -A
    git commit -m "what changed"
    git push

`build_sw.py` must run after any change to the site, or devices keep the old copy.

## Stays

`private/stays.json` is never published. Send it to a device (AirDrop on iPhone), open the site and tap "Import my stays". It stays on that device until "Remove stays".

## Credits

Map data © OpenStreetMap contributors (ODbL). Basemap by Protomaps. MapLibre GL JS, PMTiles, Noto Sans (OFL).
