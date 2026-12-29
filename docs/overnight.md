# Overnight work, 2026-12-29

Local commits only. Nothing pushed or published.

- 1. Stays: on localhost the app now reads the private stays file itself (never saved, cached or published); bed pins show in all seven cities; the Chongqing stay has an approximate pin at the nearest metro station. Checked counts in all cities.
- 2. Outlines: all 40 areas retraced along real streets and waterfronts from the map tiles (single-street areas are a band along the street), softer fill, stronger labels, teal = cool, purple = nightlife. Shapes are still approximate. Checked Seoul and Hong Kong by screenshot.
- 3. Icons: all emoji replaced with Lucide line icons stored inline (from the official lucide-static 1.96.0 package, ISC), solid pins, no gold rings; top picks are bigger pins with a star. Checked in Hong Kong.
- 4. Widths: audited all seven cities and every filter at 375px and computer width (card counts, sideways scroll, overlapping controls, tap sizes); fixed pins hiding under the Metro switch and tiny source links. Cameras is empty in Chongqing and Xi'an (none found). A few far day trips sit outside the offline map.
- 5a. Reliability and speed: new 'Download all cities' button with a saved count (all 7 downloaded in a test), shared files load once, and a quick double tap on city tabs no longer races.
- 5b. Added 14 camera and vintage spots (Chongqing, Chengdu, Xi'an, Shanghai, Beijing), each with a source, pins approx, marked 'check': several sources are old or promotional.
- 11-12. Each of the 40 areas has a page (what it's like, spots inside; descriptions are my own words). New Essentials panel per city: emergency numbers, metro, paying, phrases. Official sources linked where found; other lines are labelled general advice. Chongqing, Chengdu and Xi'an metro tips are not officially checked.
- 13-14. Dark mode follows the device, with a dark map. Bottom sheet: smoother snap, flick up or down, pressed feedback on buttons. Checked in an emulated phone only, not on an iPhone.
- 15-16. Added 8 more food, music and bar spots with sources (approx, mostly unchecked). Flagged DDC, Club FF, Yuyintang and The Wanch as possibly closed. Duplicate and far-pin check found only day trips and near neighbours; nothing of yours was deleted. District errors could only be checked by distance.
- 17. Offline: with the local server stopped, the app reloaded and all seven cities drew their map and metro, and essentials opened. File sizes left as they are: map tiles are nearly all of the 104 MB, and shrinking them means losing zoom detail.
- 18. Ten annoyances fixed: (1) filters filled half the phone, now one swipe row; (2) no search; (3) top picks not filterable; (4) offline save buried at the bottom; (5) descriptions cut to one line; (6) vague empty Saved message; (7) no distance from me; (8) list order (top picks, then yours, then extras); (9) switching city left the sheet open; (10) no nearest-first when location is on. Distance and nearest-first are untested (no location here).

## Summary

- All of this was local commits overnight; published afterwards, on your go-ahead.
- Your list jumped from item 5 to item 11, so there was no 6 to 10 to do.
- On your phone reload twice, re-import `private/stays.json` (for the new Chongqing pin) and check the saved cities.
- Not verified: anything on a real iPhone, distance and nearest-first (needs location), and new shops and restaurants (marked "check" or "not checked").
- Still thin: cameras in Chongqing and Xi'an rest on old or general listings.
- After publishing: icons removed at your request (plain text and coloured dots), and the dark map made visible.
- Stays: a bar above the filters now always shows the next stay (or a button to import it on the live site).
- Added 10+ finds per city (mostly from Instagram; RedNote needs a sign-in) and redrew the last area outline in each city.
