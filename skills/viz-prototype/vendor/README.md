# Vendored D3 libraries

Copies of the libraries a prototype's charts commonly need, so a prototype page works offline and does not depend on a CDN staying up or unchanged. `scripts/build.py` copies the file at `vendor/<package>@<version>/<path>` into a shared `prototypes/vendor/<package>@<version>/<path>` and rewrites each `<script src="https://cdn.jsdelivr.net/npm/<package>@<version>/<path>"></script>` tag in a page to a relative `<script src="../vendor/<package>@<version>/<path>"></script>`, so the library sits beside the pages as one shared copy rather than inlined into each one (keeping the editable pages small).

The folder mirrors the jsDelivr path, so the URL is the lookup key and the version is pinned by the folder name. Each package folder holds its own `LICENSE`.

## Vendored libraries

A `<script>` tag with one of these URLs is pointed at a local copy in `prototypes/vendor/` by `build.py`; any other library needs the network (look up its pinned URL yourself).

| Script URL |
|---|
| `https://cdn.jsdelivr.net/npm/@dagrejs/dagre@1.1.4/dist/dagre.min.js` |
| `https://cdn.jsdelivr.net/npm/@saehrimnir/druidjs@0.7.3/dist/druid.min.js` |
| `https://cdn.jsdelivr.net/npm/@upsetjs/venn.js@2.0.0/build/venn.min.js` |
| `https://cdn.jsdelivr.net/npm/cartogram-chart@1.4.4/dist/cartogram-chart.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-cloud@1.2.7/build/d3.layout.cloud.js` |
| `https://cdn.jsdelivr.net/npm/d3-dag@1.1.0/bundle/d3-dag.iife.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-geo-projection@4.0.0/dist/d3-geo-projection.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-hexbin@0.2.2/build/d3-hexbin.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-parliament-chart@0.0.8/build/d3-parliament-chart.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-regression@2.2.0/dist/d3-regression.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-sankey@0.12.3/dist/d3-sankey.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-tile@1.0.0/dist/d3-tile.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-voronoi-map@2.1.1/build/d3-voronoi-map.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-voronoi-treemap@1.1.2/build/d3-voronoi-treemap.min.js` |
| `https://cdn.jsdelivr.net/npm/d3-weighted-voronoi@1.1.3/build/d3-weighted-voronoi.min.js` |
| `https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js` |
| `https://cdn.jsdelivr.net/npm/jstat@1.9.6/dist/jstat.min.js` |
| `https://cdn.jsdelivr.net/npm/reorder.js@2.2.6/dist/reorder.min.js` |
| `https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js` |
| `https://cdn.jsdelivr.net/npm/umap-js@1.4.0/lib/umap-js.min.js` |

## Add or update a library

```bash
cd skills/viz-prototype/vendor
P=d3-sankey@0.12.3 F=dist/d3-sankey.min.js
mkdir -p "$P/$(dirname $F)"
curl -fL "https://cdn.jsdelivr.net/npm/$P/$F" -o "$P/$F"
curl -fL "https://cdn.jsdelivr.net/npm/$P/LICENSE" -o "$P/LICENSE"
```

Take a build that works from a plain script tag (UMD or IIFE, not an ES module), then add its row to the table above. A new version is a new folder; update the row and delete the old folder.

## Stays on the network

- **Map boundary files** (`world-atlas`, `us-atlas`): loaded with `d3.json`, and too large to vendor. For an offline map, download the file and inline the TopoJSON into the page as the data.
- **Web fonts**: the page falls back to a system font.
- **LineUp** (`lineupjs`): 770 KB and optional; ranked tables are built from core D3.
