# Spatial and geographic

Geometry datasets (regions or positions with attributes joined from a table), origin–destination links between positions, and spatial fields bring a designer here, when the task target is a spatial one: shape, spatial clusters, neighbours, or where the extremes and outliers lie. Munzner's condition for using given spatial position at all is that spatial attributes have primary importance and the central task is understanding spatial relationships; position, the most effective channel, is then spent on location and every other attribute falls to colour or size. The distinction that splits the family is what carries the value: the fill of **given geometry** (choropleth, isolines), a **symbol placed on** the geometry (proportional symbols, dots, flows), or **distorted or replaced geometry** (cartograms, tile grids).

## Geometry in D3

Every chart below needs geometry before it needs a layout. A prototype page gets it from four places, all loaded by pinned URL.

- **Core bundle** (`d3@7.9.0`): `d3.geoPath(projection)` turns GeoJSON into SVG path data (or draws to canvas with `d3.geoPath(projection, context)`); `path.centroid(feature)` gives a pixel position for a symbol or label. Projections in the bundle: `geoEqualEarth`, `geoNaturalEarth1`, `geoEquirectangular`, `geoMercator`, `geoTransverseMercator` (cylindrical and pseudocylindrical); `geoAlbers`, `geoAlbersUsa`, `geoConicEqualArea`, `geoConicConformal`, `geoConicEquidistant` (conic); `geoOrthographic`, `geoAzimuthalEqualArea`, `geoAzimuthalEquidistant`, `geoStereographic`, `geoGnomonic` (azimuthal). Also `geoGraticule10()`, `geoCircle()`, `geoInterpolate(a, b)`, `geoCentroid`, `geoContains`, `geoDistance`.
- **Fitting:** `projection.fitSize([width, height], geojson)` sets scale and translate from the data; `fitExtent` adds margins. Use it instead of hand-tuned `scale`/`translate`, whose defaults assume a 960×500 canvas.
- **`topojson-client`** (not in the bundle; global `topojson`): `https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js`. `topojson.feature(topology, topology.objects.x)` returns a GeoJSON FeatureCollection; `topojson.mesh(topology, object, (a, b) => a !== b)` returns interior borders as one MultiLineString, each shared edge drawn once; `topojson.merge` unions regions; `topojson.neighbors` gives adjacency.
- **`d3-geo-projection`** (not in the bundle; load after `d3`, it adds to the `d3` global): `https://cdn.jsdelivr.net/npm/d3-geo-projection@4.0.0/dist/d3-geo-projection.min.js`. Adds `geoRobinson`, `geoWinkel3`, `geoMollweide`, `geoEckert4`, `geoInterruptedHomolosine`, `geoBertin1953` and many other projections, plus `geoProject(object, projection)` and `geoStitch(object)`. Needed only when the core projections do not suffice; `geoEqualEarth` covers equal-area world maps without it.

Pinned boundary files (TopoJSON, fetched with `d3.json(url)`; all verified HTTP 200):

| File | Objects | Size | Notes |
|---|---|---|---|
| `https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json` | `countries` (177), `land` | 108 kB | Natural Earth 4.1.0, unprojected longitude/latitude; the scale for a whole-world view |
| `https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json` | `countries` (241), `land` | 756 kB | Adds small states and islands; for continent-level views |
| `https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-10m.json` | `countries` (255), `land` | 3.7 MB | Country-level zoom only |
| `https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json` (also `land-50m`, `land-10m`) | `land` | 55 kB | Background landmass with no borders |
| `https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/counties-10m.json` | `counties` (3231), `states` (56), `nation` | 842 kB | US Census 2017, unprojected, includes territories; pair with `d3.geoAlbersUsa()` |
| `https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json` | `states` (56), `nation` | 115 kB | As above without counties; `nation-10m.json` has the outline only |
| `https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/counties-albers-10m.json` | `counties` (3142), `states` (51), `nation` | 795 kB | Pre-projected with `geoAlbersUsa` to a 975×610 viewport; draw with `d3.geoPath()` and no projection |
| `https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-albers-10m.json` | `states` (51), `nation` | 82 kB | Pre-projected, as above; `nation-albers-10m.json` likewise |

Gotchas that apply to every map below:

- **Join key.** world-atlas `id` is the ISO 3166-1 numeric code as a three-character string (`"528"`); us-atlas `id` is the FIPS code as a string with leading zeros (`"06"`, `"06069"`); both also carry `properties.name`. A CSV parsed with `d3.autoType` turns `"06"` into `6` and the join silently fails; build a `Map` keyed on the padded string. In world-atlas, N. Cyprus, Somaliland and Kosovo have no `id`.
- **Unmatched regions.** A region with no data row must get an explicit "no data" fill outside the colour scale, or it reads as the lowest value.
- **Pre-projected files.** The `-albers` files are in pixels, so points to overlay must be projected with `d3.geoAlbersUsa().scale(1300).translate([487.5, 305])`, the projection the files were made with.
- **Winding order.** D3 treats polygons as spherical and expects clockwise exterior rings, the opposite of GeoJSON RFC 7946; a hand-made or converted GeoJSON with the other order fills the whole globe except the region. The pinned TopoJSON files are already correct.
- **`geoAlbersUsa`** is a composite of three conic equal-area projections with Alaska drawn at 0.35× its true relative area; it does not support `center`, `rotate`, `clipAngle` or `clipExtent`.
- **Projection choice is an encoding decision.** Area on screen carries visual weight, so a map whose fills or symbols are compared across regions needs an equal-area projection (`geoEqualEarth`, `geoAlbers`, `geoConicEqualArea`, `geoAzimuthalEqualArea`); Mercator inflates areas towards the poles.

## Choropleth (classed choropleth, shaded area map)

- **Data:** geometry of regions (categorical key) joined to 1 quantitative or ordinal attribute per region; from a table: group by region, then divide by population or area so the value is intensive (rate, share, density, mean).
- **Task:** summarize the spatial distribution of one attribute; locate clusters, gradients and outlier regions; compare neighbouring regions.
- **Mark and channels:** one area mark per region with shape, size and position given by geography; colour luminance (sequential) or two hues with luminance (diverging) carries the value, usually binned into classes.
- **Shows well:** regional patterns and spatial autocorrelation at a glance, in a form readers already know; best when regions are roughly equal in size (Munzner).
- **Breaks when:** the value is a raw count (the map then shows where people live), or region sizes differ widely, since salience follows region area and not the value; small dense regions vanish. Luminance supports only a few distinguishable steps: beyond about seven classes of a single-hue ramp readers cannot match colour to legend (Monmonier 1977, via Wikipedia).
- **D3:** core. `topojson.feature` → `d3.geoPath(projection)`; colour with `d3.scaleQuantile` or `d3.scaleQuantize`/`scaleThreshold` over `d3.schemeBlues[k]`; draw borders once with `topojson.mesh`. In one experiment quantile classes gave the most accurate map reading and matched legends across a map series raised comparison accuracy by about 28% (Brewer & Pickle 2002).
- **Instead:** proportional symbol map for counts; tile grid map or Dorling cartogram when small regions matter as much as large ones (both trade away true shape); a sorted bar chart when the task is ranking and location is secondary (trades away the spatial pattern for position on a common scale).

## Proportional symbol map (bubble map, graduated symbol map)

- **Data:** positions (points, or region centroids) + 1 quantitative attribute that is a non-negative total; from a table: group by place, sum the magnitude.
- **Task:** locate the extremes and compare magnitudes across places; summarize where a total concentrates.
- **Mark and channels:** one point mark per place at its geographic position; area (2D size) carries the value; colour hue is free for a categorical attribute. Geometry stays in the background as context.
- **Shows well:** counts and totals without the region-size bias of a choropleth; small places with large values become visible.
- **Breaks when:** symbols overlap in dense areas and occlude each other and the boundaries; area is a weak magnitude channel, so small differences are hard to see and readers underestimate large circles (Flannery 1956 found a predictable underestimation; the compensating exponent is 0.5716 in place of 0.5). A value range above about 1000:1 leaves the small symbols invisible, and below about 10:1 the map looks uniform (Wikipedia, proportional symbol map).
- **D3:** core. `d3.scaleSqrt().range([0, rMax])` so area, not radius, is proportional to the value; position from `projection([lon, lat])` or `path.centroid(feature)`. Sort descending by value before drawing so small circles sit on top, and give circles a stroke and partial opacity; the legend is a set of nested circles aligned at the bottom.
- **Instead:** spike map (length, not area, carries the value and overlaps less, but tall spikes point away from their place); choropleth of the rate when the rate is the question; a sorted bar chart for accurate magnitude comparison.

## Dot density map (dot distribution map)

- **Data:** regions + 1 count attribute (one-to-many: one dot stands for N units, placed inside the region), optionally 1 categorical attribute that splits the count; or one position per item (one-to-one). Only counts are valid, not rates.
- **Task:** summarize the spatial distribution and density of a population; locate clusters; with hue, see where categories mix or separate.
- **Mark and channels:** one point mark of uniform size per N units; position inside the region; the density of marks carries the value; hue carries the category.
- **Shows well:** density variation within and across regions without the uniform fill of a choropleth; categorical composition in place (segregation, land use).
- **Breaks when:** dots coalesce into a solid mass in dense areas so higher densities cannot be told apart; readers take a randomly placed dot for a real location; quantities cannot be read off, and readers tend to underestimate dot density (Wikipedia, dot distribution map). A density range above about 1:1000 cannot be shown with one dot value (Mackay 1949, via Wikipedia).
- **D3:** core, by hand: for each region draw `round(count / N)` random points in `d3.geoBounds(feature)` and keep those where `d3.geoContains(feature, point)` is true (rejection sampling), then project. Draw on canvas (`d3.geoPath(projection, context)`) above a few thousand dots (rule of thumb); shuffle the draw order across categories so the last-drawn hue does not cover the others.
- **Instead:** choropleth of density (trades away within-region texture and category mixing); hexbin map for one-to-one points (trades individual positions for readable counts).

## Pin map (marker map, point map, locator map)

- **Data:** positions of discrete items (up to a few hundred, rule of thumb), optional categorical attribute per item.
- **Task:** lookup or locate individual items; browse what is near a place; identify one item's attributes on demand.
- **Mark and channels:** one point mark per item at its position; hue or shape carries a category; no magnitude channel.
- **Shows well:** where each item is, relative to recognisable geography and to the other items.
- **Breaks when:** items are numerous or clustered: overplotting hides how many items sit at one place, and several items at one coordinate look like one.
- **D3:** core. `projection([lon, lat])` returns pixel coordinates, or `null` when the point is clipped; for nearest-point hover use `d3.Delaunay.from(points).find(x, y)`. D3 has no basemap: context is a `land` outline from world-atlas, or raster tiles via `d3-tile` (`https://cdn.jsdelivr.net/npm/d3-tile@1.0.0/dist/d3-tile.min.js`, verified), which only computes which tiles to show and needs a tile server URL.
- **Instead:** hexbin map or density contours when the count per area is the question (trades away the individual item); proportional symbols when items aggregate to places.

## Hexbin map (binned point map, 2D histogram on a map)

- **Data:** many positions (thousands and up, rule of thumb), optional quantitative attribute per item; derived: count or mean per hexagonal cell.
- **Task:** summarize the density of points; locate hotspots; compare density between areas.
- **Mark and channels:** one hexagonal area mark per non-empty cell on a regular grid; colour luminance carries the count (or mean); alternatively hexagon area carries the count and colour a second attribute.
- **Shows well:** density where a pin map would overplot; equal-area cells remove the region-size bias of administrative units.
- **Breaks when:** the cell size is wrong for the pattern (too large hides hotspots, too small leaves noise), and the result depends on that choice; raw counts again mostly show where people are; cells straddle meaningful boundaries such as coastlines.
- **D3:** `d3-hexbin` (not in the bundle; adds `d3.hexbin` to the global): `https://cdn.jsdelivr.net/npm/d3-hexbin@0.2.2/build/d3-hexbin.min.js`. Project the points to pixels first, then `d3.hexbin().extent([[0, 0], [w, h]]).radius(r)(points)`; each bin is an array of its points with `x` and `y`, drawn with `hexbin.hexagon()` and a `translate`. Binning in pixel space means cells are equal-area on the ground only under an equal-area projection.
- **Instead:** density heat map (smooth, no cell artefacts, but no countable unit); choropleth when the reader must act per administrative region.

## Tile grid map (equalised cartogram, grid cartogram, hex tile map)

- **Data:** regions (tens to a couple of hundred, rule of thumb) + 1 quantitative or categorical attribute per region, plus a hand-made grid position per region that approximates geography.
- **Task:** compare an attribute across regions that should carry equal weight (seats, states, member countries); locate a known region; summarize the pattern without size bias.
- **Mark and channels:** one equal-sized square or hexagon per region; position on the grid approximates location; colour carries the value. The uniform cell can instead hold a small chart (sparkline, bar) per region.
- **Shows well:** every region equally visible and equally easy to hover or label, including the small ones a choropleth loses.
- **Breaks when:** readers recognise places by shape and neighbours, both of which the grid removes or shifts, so an unfamiliar audience cannot find regions without labels; adjacency in the grid is not adjacency on the ground; the layout is a judgement call and several rival layouts exist for the same country.
- **D3:** no module. The layout is a lookup table of `{id, col, row}` authored by hand (or taken from a published grid); draw `rect`s at `col * size, row * size`, or hexagons with odd rows offset by half a cell, and put a two-letter label in every cell.
- **Instead:** choropleth when true shape and adjacency matter (trades away equal visibility); Dorling cartogram when a size attribute must be shown as well.

## Contiguous cartogram (density-equalising map, value-by-area map)

- **Data:** regions + 1 quantitative total (as area), optionally a second attribute (as colour).
- **Task:** summarize how a total is distributed across regions while keeping them recognisable; present a striking disparity between land area and the mapped quantity.
- **Mark and channels:** one area mark per region; area (2D size) carries the value; shape and position are distorted but borders with neighbours are kept; colour is free for a second attribute.
- **Shows well:** the size bias of a choropleth removed while topology is preserved; in a controlled study contiguous cartograms had the lowest error for compare, find-top-k and detect-change tasks among four cartogram types (Nusrat, Alam & Kobourov 2018).
- **Breaks when:** distortion is strong enough that regions are unrecognisable; reading requires comparing each shape with a memory of the original; area judgement of irregular shapes gives rough ratios only, and anamorphic methods do not guarantee exact areas.
- **D3:** not in core and no maintained d3 v7 module. `cartogram-chart` (`https://cdn.jsdelivr.net/npm/cartogram-chart@1.4.4/dist/cartogram-chart.min.js`, verified; global `Cartogram`) renders an iterative contiguous cartogram from TopoJSON as a self-contained component (it draws its own SVG, so it does not compose with other D3 layers). Otherwise precompute the distorted geometry offline and ship it as TopoJSON.
- **Instead:** Dorling cartogram (computable in core, sizes easier to compare, shape lost); proportional symbol map (true geography kept, symbols overlap); show the undistorted map alongside either.

## Dorling cartogram (circle cartogram; Demers cartogram with squares)

- **Data:** regions + 1 quantitative total, optionally a second attribute for colour; tens to a few hundred regions (rule of thumb).
- **Task:** compare totals across regions and summarize their broad spatial pattern.
- **Mark and channels:** one circle (Dorling) or square (Demers) per region; area carries the value; position approximates the region's location, displaced until no two marks overlap; colour carries a second attribute.
- **Shows well:** every region visible with no overlap, which a proportional symbol map cannot guarantee; simple shapes are easier to compare in size than distorted outlines. Participants rated it best for the "big picture" (Nusrat et al. 2018).
- **Breaks when:** the task depends on adjacency or exact location: both shape and topology are lost, and the find-adjacency error was 24% against 11% for contiguous cartograms (Nusrat et al. 2018). Regions drift far from their true place where many large values crowd together.
- **D3:** core. `d3.forceSimulation(nodes)` with `d3.forceX`/`d3.forceY` pulling each node to its projected centroid and `d3.forceCollide(d => r(d.value) + 1)`; radius from `d3.scaleSqrt`. Run it to completion before drawing (`simulation.stop(); simulation.tick(300)`), and raise `forceCollide().iterations` if circles still overlap.
- **Instead:** proportional symbol map (true positions, overlap accepted); tile grid map (equal sizes, value on colour only).

## Bivariate choropleth

- **Data:** regions + 2 quantitative attributes, each binned into 3 ordered classes.
- **Task:** discover where two attributes agree or disagree across space (correlation, located).
- **Mark and channels:** one area mark per region; colour from a 3×3 palette made by blending two sequential single-hue ramps, so each hue's saturation carries one attribute.
- **Shows well:** the corner classes (both high, both low, one high and one low) and where they cluster.
- **Breaks when:** readers must decode two attributes from one colour, which needs constant reference to the legend; middle classes are hard to tell apart; n classes per attribute give n² colours, so more than 3×3 is unreadable (Stevens). Without an expected relationship between the attributes the map has no message.
- **D3:** core. Two `d3.scaleQuantile().range([0, 1, 2])` scales index a nine-colour array (`colors[y * 3 + x]`); the legend is a 3×3 grid of squares rotated 45° with an axis label per attribute, and it is not optional.
- **Instead:** two small-multiple choropleths side by side (each attribute readable, the relationship left to the eye); a scatterplot of the two attributes linked to a map (the correlation on position, location on demand).

## Density heat map and isoline map (contour map, isopleth, isarithmic map, kernel density map)

- **Data:** a scalar field on a grid (1 quantitative value per cell), or many positions from which a density field is derived by kernel density estimation; the phenomenon must be continuous in space.
- **Task:** understand the shape of a field: locate peaks, ridges and gradients; with point input, locate hotspots.
- **Mark and channels:** isolines are line marks joining equal values, and their spacing shows the gradient (close lines are steep); filled bands are area marks with colour luminance for the value level, or a diverging scheme around a meaningful midpoint.
- **Shows well:** shape and gradient of a continuous surface using 2D position only, free of administrative units.
- **Breaks when:** the data is not continuous (values aggregated by region, sparse samples): interpolation invents structure between samples; a kernel bandwidth or contour interval chosen badly creates or hides hotspots; many contour levels clutter; a density of events again mostly shows where people are.
- **D3:** core. From points: `d3.contourDensity().x(..).y(..).size([w, h]).bandwidth(b).thresholds(k)(points)` on already-projected pixel coordinates. From a grid: `d3.contours().size([n, m]).thresholds(t)(values)` on a flat row-major array. Both return GeoJSON MultiPolygons with `.value`, drawn with `d3.geoPath()` and no projection; grid contours are in grid units and need scaling (`d3.geoIdentity().fitSize(...)`), or `geoProject`/`geoStitch` from `d3-geo-projection` to reproject onto a globe.
- **Instead:** hexbin map (discrete cells with honest counts, no smoothing); choropleth when data only exists per region.

## Flow map (origin–destination map)

- **Data:** links between positions with 1 quantitative magnitude, optionally directed; from a table of trips: group by (origin, destination), sum the magnitude, and keep the largest flows.
- **Task:** summarize the volume and direction of movement between places; locate the dominant corridors and hubs; identify one place's inflows and outflows.
- **Mark and channels:** one connection mark (curved line) per origin–destination pair between two geographic positions; line width carries the magnitude; an arrowhead carries direction; hue can carry direction or category.
- **Shows well:** a small number of dominant flows in their geographic setting. In a 215-participant study curved flows were read more accurately than straight ones, arrowheads beat tapered widths for direction, and flows between nodes beat flows between areas (Jenny et al. 2018).
- **Breaks when:** flows are many: lines cross and overlap, long flows dominate visually regardless of volume, and short flows between close places disappear under wide ones; a complete origin–destination matrix of n places has n² links.
- **D3:** core, by hand: no flow-map layout exists. Draw each flow as an SVG quadratic Bézier between the projected endpoints with the control point offset perpendicular to the chord (longer flows curved more), `stroke-width` from `d3.scaleLinear` (width is a length, so not `scaleSqrt`), and an SVG `<marker>` or hand-drawn arrowhead; draw largest flows first so thin ones stay visible. Branching "distributive" flow maps (Minard style) have no D3 layout and are drawn manually.
- **Instead:** an origin × destination matrix heatmap (every flow readable, no occlusion, geography lost); a Sankey or chord diagram for volumes between a few places; an OD map (see table) when both geography and all flows are needed.

## Connection map (route map, link map)

- **Data:** links between positions without a magnitude, or paths given as ordered sequences of positions (routes, tracks).
- **Task:** identify which places are connected and by what path; summarize the reach of a network from a hub.
- **Mark and channels:** one line mark per connection or route; position given by the endpoints (great-circle arc) or by the route's real geometry; hue for a category; opacity so that overlapping lines accumulate into density.
- **Shows well:** the extent and structure of a network (airline routes, cables, journeys) and, for real routes, where exactly a path runs.
- **Breaks when:** connections are many and unweighted: the picture becomes a hairball in which hubs are visible and individual links are not; rare connections drawn as strongly as frequent ones bury the main pattern.
- **D3:** core. Pass `{type: "LineString", coordinates: [[lon0, lat0], [lon1, lat1]]}` to `d3.geoPath(projection)`: D3 interpolates the great arc and cuts it at the antimeridian, so no manual splitting is needed. `d3.geoInterpolate(a, b)(t)` gives points along the arc for animation.
- **Instead:** flow map once the connections carry a magnitude; a node-link diagram with a free layout when topology matters more than geography.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Unclassed choropleth | regions + 1 quant | Choropleth with a continuous colour scale; shows the overall pattern, weaker for reading a region's value |
| Small-multiple maps | regions + 1 quant × time or category | One choropleth or symbol map per slice with a shared legend; how change over time or a second attribute is shown without a bivariate palette |
| Value-by-alpha map | regions + 2 quant | Bivariate choropleth variant: the second attribute (population, reliability) sets opacity, so sparse regions fade |
| Dasymetric map | regions + 1 quant + ancillary land-use data | Choropleth or dot density refined so the value is drawn only where the phenomenon occurs |
| Spike map | positions + 1 quant | Proportional symbol map with a thin vertical triangle whose length carries the value; drawn by hand as a three-point path |
| Graduated (range-graded) symbol map | positions + 1 ord or binned quant | Proportional symbols in a few fixed size classes; sizes are distinguishable but ratios cannot be read |
| Pie or glyph symbol map | positions + several attributes | Proportional symbol whose glyph also shows composition; complex glyphs need explanation |
| Non-contiguous cartogram | regions + 1 quant | Each region keeps its shape and is scaled about its own centroid (an SVG `transform`); recognisable, but adjacency reads poorly (48.5% error, Nusrat et al. 2018) |
| Demers cartogram | regions + 1 quant | Dorling cartogram with squares; same force layout with a rectangular collision test |
| Rectangular cartogram | regions + 1 quant | Regions as rectangles that keep adjacency; highest error on most tasks in Nusrat et al. 2018 |
| Mosaic (block) cartogram | regions + 1 count | Each region built from equal-value cells; between a tile grid map and a contiguous cartogram |
| Distance (linear) cartogram | positions + travel time or cost | Distorts distance from a centre, not area; schematic transit maps are the common case |
| Isochrone map | origin + travel-time field | Isoline map where the field is time or cost from one place |
| OD map | origin–destination pairs + magnitude | A grid of small maps, one per origin cell, each showing destinations; replaces flow lines with cells and so avoids occlusion (Wood, Dykes & Slingsby 2010) |
| Bundled flow map | origin–destination pairs | Flow or connection map with links routed into shared bundles to cut clutter; individual links can no longer be followed |
| Vector field map (wind map, flow glyphs, streamlines) | field with 2 quant per cell (direction, speed) | Arrow glyphs on a grid or traced streamlines; for continuous movement, where flow maps show discrete links |
| Raster map (grid heat map, satellite image) | field on a uniform grid | One colour per cell with no contouring; drawn on canvas |
| Topographic and shaded relief map | elevation field | Isolines of elevation, with hypsometric tints or hillshading; the task is terrain shape |
| Extruded (prism) map, 3D surface | regions or field + 1 quant | Value as height; adds occlusion and perspective distortion to what a choropleth or contour map shows flat |
| Voronoi map | positions | Cells of nearest-site territory (`d3.Delaunay`, or `d3-geo-voronoi` on the sphere); also the usual hover layer for point maps |
| Globe (orthographic view) | any of the above | `d3.geoOrthographic().clipAngle(90)`; shows true shapes near the centre and hides half the data |

## Sources

- https://cs.ubc.ca/~tmm/talks/vad/VAD-spatial.pdf — Munzner, VAD slides, spatial data: when to use given spatial position; idiom boxes and pros/cons for choropleth, symbol, cartogram, dot density and topographic maps; vector field idiom families
- https://www.data-to-viz.com/graph/choropleth.html — choropleth definition, normalisation and region-size caveats
- https://www.data-to-viz.com/graph/bubblemap.html — bubble map data forms; area-not-radius, overlap, legend
- https://www.data-to-viz.com/graph/hexbinmap.html — the two meanings of hexbin map (tiles per region, binned points); loss of recognisable shape
- https://www.data-to-viz.com/graph/cartogram.html — cartogram definition and distortion caveat
- https://www.data-to-viz.com/story/MapConnection.html — connection maps, great circles, drawing order by volume
- https://datavizcatalogue.com/methods/flow_map.html — flow map description, bundling against clutter
- https://datavizcatalogue.com/methods/dot_map.html — dot map one-to-one and one-to-many, not for exact values
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — FT Visual Vocabulary spatial section: rates for choropleths, totals for symbols, equalised and scaled cartograms
- https://en.wikipedia.org/wiki/Choropleth_map — classed versus unclassed, class-count limit (Monmonier 1977), extensive versus intensive variables, MAUP
- https://en.wikipedia.org/wiki/Proportional_symbol_map — Flannery scaling, value-range limits, overlap conventions, nested legend
- https://en.wikipedia.org/wiki/Dot_distribution_map — dot placement, coalescence, valid variables, underestimation, Mackay's range
- https://en.wikipedia.org/wiki/Cartogram — cartogram taxonomy by shape and topology preservation
- https://en.wikipedia.org/wiki/Flow_map — flow map taxonomy and history
- https://en.wikipedia.org/wiki/Contour_line — isoline terms, spacing as gradient, interpolation from samples
- https://ar5iv.arxiv.org/html/1504.02218 — Nusrat, Alam & Kobourov, "Evaluating Cartogram Effectiveness": per-task results for four cartogram types
- https://web.engr.oregonstate.edu/~zhange/images/FlowMapPaper.pdf — Jenny et al., "Design principles for origin-destination flow maps": abstract, study findings and the list of principles
- https://www.joshuastevens.net/cartography/make-a-bivariate-choropleth-map/ — bivariate choropleth construction and the 3×3 limit
- https://colorbrewer2.org/learnmore/schemes_full.html — sequential, diverging and qualitative scheme definitions
- https://d3js.org/d3-geo — spherical geometry, winding order, antimeridian cutting
- https://d3js.org/d3-geo/path — `geoPath`, centroid, null projection for pre-projected geometry
- https://d3js.org/d3-geo/projection — `fitSize`/`fitExtent`, defaults, `geoIdentity`
- https://d3js.org/d3-geo/conic — `geoAlbersUsa` composition and limits
- https://d3js.org/d3-geo/shape and https://d3js.org/d3-geo/math — graticule, circle, `geoInterpolate`, `geoContains`
- https://d3js.org/d3-contour/contour and https://d3js.org/d3-contour/density — contour and density contour APIs
- https://d3js.org/d3-force/collide — `forceCollide` for the Dorling layout
- https://github.com/topojson/topojson-client — `feature`, `mesh` filter, `merge`, `neighbors`
- https://github.com/topojson/world-atlas and https://github.com/topojson/us-atlas — file lists, ids, sources, the pre-projected `-albers` files
- https://github.com/d3/d3-geo-projection — extra projections, `geoProject`, `geoStitch`, script-tag loading
- https://github.com/d3/d3-hexbin and https://github.com/d3/d3-tile — hexbin and tile APIs
- Known through search-result abstracts only, full text not read: Brewer & Pickle 2002 (classification methods, Annals of the AAG 92(4)); Wood, Dykes & Slingsby 2010 (OD maps, The Cartographic Journal 47(2))
