# Vendored D3 libraries

Copies of the libraries the chart atlas names, so a prototype page works offline and does not depend on a CDN staying up or unchanged. `scripts/build.py` replaces each `<script src="https://cdn.jsdelivr.net/npm/<package>@<version>/<path>"></script>` tag in a page with the file at `vendor/<package>@<version>/<path>`, inlined, and keeps the URL in `data-src` as the record of what was inlined.

The folder mirrors the jsDelivr path, so the URL is the lookup key and the version is pinned by the folder name. Each package folder holds its own `LICENSE`.

## Add or update a library

```bash
cd skills/viz-prototype/vendor
P=d3-sankey@0.12.3 F=dist/d3-sankey.min.js
mkdir -p "$P/$(dirname $F)"
curl -fL "https://cdn.jsdelivr.net/npm/$P/$F" -o "$P/$F"
curl -fL "https://cdn.jsdelivr.net/npm/$P/LICENSE" -o "$P/LICENSE"
```

Take a build that works from a plain script tag (UMD or IIFE, not an ES module), then put the same URL in the chart's D3 line in the atlas. A new version is a new folder; change the atlas URL to it and delete the old folder once no atlas file names it.

## Stays on the network

- **Map boundary files** (`world-atlas`, `us-atlas`): loaded with `d3.json`, and too large to vendor. For an offline map, download the file and inline the TopoJSON into the page as the data.
- **Web fonts**: the page falls back to a system font.
- **LineUp** (`lineupjs`): 770 KB and optional; the atlas entries build ranked tables from core D3.
