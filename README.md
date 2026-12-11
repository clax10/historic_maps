# historic_maps

Deep-zoom viewers of historical city maps, published with GitHub Pages at
https://clax10.github.io/historic_maps/.

## Layout
- `index.html`: the list of hosted cities (`mexico-city`, `paris`, `london`, `sydney`, `melbourne`, `brisbane`, `canberra`). Geelong is preserved on the `archive/geelong` branch, removed individual maps (`mexico-city` `m1778` & `m2016`, `brisbane` `m1920`) are preserved on `archive/removed-maps`, and the superseded Fullwood 1888 Sydney panorama (`sydney/m1888`) is preserved on `archive/sydney-fullwood-1888` rather than hosted on the live site.
- `<city>/`: one viewer per city, for example `mexico-city/` or `paris/`:
  - `index.html`: the viewer. Its `MAPS` list holds each map's title, notes, numbered details (`s`: image fractions
    `[x, y, w, h, title, text]`) and source; `COV` and `YR` drive the locator (area shown, as
    `[latS, latN, lonW, lonE]`, or a point).
  - `openseadragon.min.js`: a local copy of OpenSeadragon 5.0.1.
  - `z/<id>.dzi` and `z/<id>_files/`: Deep Zoom tiles (2046 px JPEG tiles, 1 px overlap); `z/t_<id>.jpg`: the
    377 × 300 thumbnail in the date strip. Map ids are `m` plus the year the map shows (`m1628`).
- `manifest.webmanifest`, `sw.js`, `pwa.js`, `favicon.ico`/`favicon.svg`, and `icons/`: Progressive Web App metadata, faceted compass-rose favicons/app icons, app-shell precaching, and bounded offline DZI tile caching (`hm-maps-v1`).
- `tools/dzi.py`: cuts a scan into Deep Zoom tiles.
- `.nojekyll`: serve files as they are (no Jekyll build).

## Adding a map
1. Get the largest scan available (Library of Congress IIIF, David Rumsey via the Internet Archive, Wikimedia Commons, State Library Victoria).
2. Tile it: `python3 tools/dzi.py scan.jpg mexico-city/z m1890 [max side, default 12000]`. A cap of 9,000–12,000 px
   keeps the detail and holds a map to about 15–20 MB. The script also writes `m1890_preview.jpg` (1,400 px, ignored by
   git) for placing the details.
3. Make the thumbnail `z/t_m1890.jpg` (377 × 300, centre crop) and add the map's entry to `MAPS`, `COV` and `YR`.

## Adding a city
Copy an existing viewer (e.g. `mexico-city/` or `paris/`) to a new folder, empty `z/`, replace the `MAPS`, `COV`, `YR`, waterways/parks and places data (the locator's projection is centred on `LAT0`/`LON0`), and add a card to the root `index.html`.

## Size
GitHub Pages sites can be up to 1 GB, and each file under 100 MB. Paris is 227 MB, Mexico City 151 MB, London 100 MB, Sydney 86 MB, Melbourne 79 MB, Canberra 55 MB and Brisbane 49 MB (~746 MB total across all seven hosted cities).

## Licences
David Rumsey Map Collection images are CC BY-NC-SA 3.0 (non-commercial use). The Uppsala map and folding-screen photographs are CC BY-SA 4.0. Library of Congress, NASA / USGS Landsat, BnF Gallica, UK Hydrographic Office, State Library Victoria, Queensland State Archives, State Library of Queensland, City of Sydney Archives, State Library of New South Wales, National Archives of Australia and National Library of Australia public-domain/open-access scans are credited inside each viewer.
