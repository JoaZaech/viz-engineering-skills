# Text

Text reaches a chart only through a derivation: tokenise the documents, then count terms (a table of term + frequency), keep the order of words (sequences, which form a tree or a network), or score segments (a quantitative attribute over document position or time). The task targets are the usual ones (extremes and distribution of term frequency, topology of word relations, trends of topics or tone) and the items are words, so a label is part of every mark. The distinction that splits the family is whether the chart keeps **word order and context** (word tree, concordance, annotated text, dispersion plot) or reduces the text to a **bag of counted terms** (word cloud, term bars, term scatterplot, topic stream).

All derivations below assume stop words are removed and word forms are merged (lower-casing, stemming or lemmatising) first; skipping this leaves "the" and "and" as the largest marks in every chart.

## Word cloud (tag cloud, Wordle)

- **Data:** table of term (categorical key) + frequency or weight (quantitative), usually the top 30–150 terms (rule of thumb); from text: tokenise, group by term, count. A tf-idf weight against a background corpus replaces the raw count when distinctive terms are wanted.
- **Task:** enjoy or present the gist of a text; identify the few most prominent terms. Topic identification is the task for which design choices mattered least in a controlled comparison (Felix, Franconeri & Bertini 2018).
- **Mark and channels:** the word itself is the mark; font size carries the frequency; position, rotation and usually colour carry nothing.
- **Shows well:** the handful of largest terms, and an impression of subject matter; readers scan it, with attention drawn to large words and the centre (Lohmann et al. 2009, via Wikipedia).
- **Breaks when:** values must be compared: font size mixes length and area, longer words and words with ascenders and descenders look bigger at equal frequency, and non-adjacent words cannot be compared. Meaningless position makes it poor for finding a specific word, related words are scattered, and counts per word miss concepts spread over synonyms (Hearst et al. 2019).
- **D3:** `d3-cloud` (not in the bundle). For a script-tag page pin the 1.x UMD build, `https://cdn.jsdelivr.net/npm/d3-cloud@1.2.7/build/d3.layout.cloud.js` (verified; adds `d3.layout.cloud`); 2.x is ESM-only with a different API (`CloudLayout`, `getSprite`, `place`). The layout is asynchronous (`.on("end", draw).start()`), random unless `.random()` is seeded, and a word that does not fit is silently left out, so compare the output length with the input.
- **Instead:** ranked term bar chart (accurate values and ranks, no visual appeal); a grouped word cloud, with related words placed together and separated by whitespace or hue, which made categories easier to understand than an ungrouped cloud (Hearst et al. 2019).

## Ranked term bar chart (keyword bar list, term lollipop)

- **Data:** table of term + frequency or weight, top 10–30 terms (rule of thumb); same derivation as the word cloud. With a categorical attribute (source, period), one small multiple per category.
- **Task:** compare term frequencies; identify the extremes and the rank of a term; lookup a known term when sorted alphabetically.
- **Mark and channels:** one line or bar mark per term; length on a common scale carries the frequency; vertical position carries the rank; the term is the axis label.
- **Shows well:** exact order and ratios between terms, free of the word-length bias. Adding a bar next to each word improved the accuracy of value reading over font size alone (Felix et al. 2018).
- **Breaks when:** many terms are needed: each takes a full row, so the list shows far fewer terms than a cloud in the same space; the long tail of a frequency distribution is cut off.
- **D3:** core. `d3.rollup` to count, `d3.scaleBand` for terms and `d3.scaleLinear` for counts; horizontal bars so labels read without rotation.
- **Instead:** word cloud when the count of terms shown matters more than their values; term scatterplot when two corpora are compared.

## Word tree

- **Data:** a text as token sequences and a chosen root word or phrase; derived: the tree of all continuations of the root (a suffix tree), each node a word with the number of occurrences of the path leading to it. The original handled a text of about a million tokens by building the tree per search term (Wattenberg & Viégas 2008).
- **Task:** explore how a known term is used; browse and compare the phrases that follow (or precede) it; identify repeated phrasing.
- **Mark and channels:** node-link tree laid out left to right in reading order; each node is a word whose font size carries the frequency of that continuation; connection marks join a word to its continuations.
- **Shows well:** recurring phrases as thick shared branches, with every instance still readable as a sentence fragment; it keeps the linear order of the text.
- **Breaks when:** there is no root to start from: it is a search interface with no overview, and the reader must already know a word that occurs. A frequent root yields more leaves than fit (the tree for "the" in the King James Bible had about 64,000), so small subtrees must be collapsed; only one side of the context is shown at a time.
- **D3:** core, with a hand-built trie. Collect the token sequence after each occurrence of the root up to the sentence end, insert into a nested map, merge single-child chains into one node, then `d3.hierarchy` and `d3.tree` for the vertical positions. Horizontal positions come from measured text widths (`getComputedTextLength`), not from tree depth; font size proportional to the square root of the frequency, as in the original.
- **Instead:** keyword-in-context concordance (every instance on its own line, no aggregation); phrase net when the relation of interest is a pattern between two words and not a continuation.

## Keyword in context (KWIC, concordance)

- **Data:** a text and a keyword; derived: one row per occurrence with left context, keyword and right context, plus document and position.
- **Task:** lookup and browse the individual uses of a term; compare its contexts by sorting on the word before or after.
- **Mark and channels:** one line of text per occurrence; horizontal position aligns the keyword in a central column; vertical order carries the sort.
- **Shows well:** the actual wording around each occurrence, and repeated neighbours once sorted, since identical contexts become adjacent rows.
- **Breaks when:** occurrences are numerous: nothing is aggregated, so the reader must read rows; patterns longer than the adjacent word are not grouped. The word tree was introduced as the visual form of this technique.
- **D3:** core, in HTML and not SVG: a three-column grid or table with the left context right-aligned, so the keyword column lines up; `d3.sort` on the first right or last left token.
- **Instead:** word tree (aggregates shared continuations, hides individual lines until expanded).

## Phrase net

- **Data:** a text and a pattern linking two words ("X and Y", "X of Y", "X's Y"); derived: a directed network with words as nodes and one link per matched pair, weighted by match count, filtered to the most frequent words.
- **Task:** discover the topology of a relation between words: which words pair up, which are hubs, which direction dominates.
- **Mark and channels:** node-link diagram; each node is a word with font size for its total occurrences in matches; each connection mark is an arrow from first to second word with width for the pair's frequency; colour luminance can carry the ratio of outgoing to incoming links.
- **Shows well:** the overall structure of one relation across a whole text, which a different pattern can change completely (van Ham, Wattenberg & Viégas 2009).
- **Breaks when:** too many words are kept: word labels are wide nodes and overlap long before point nodes would, and crossing links hide the pairs; the result depends entirely on the pattern, and a pattern with few matches gives a fragmented graph.
- **D3:** core. Match with a regular expression over the token stream, count pairs with `d3.rollup`, keep the top-N words; lay out with `d3.forceSimulation` using `forceLink`, `forceManyBody` and a collision radius from each label's measured width; arrows as SVG markers. `forceCollide` is circular, so wide labels need either generous radii or a rectangular collision pass written by hand.
- **Instead:** a ranked bar chart of the most frequent pairs (exact counts, no network structure); word tree for continuations of one word.

## ThemeRiver (topic stream, streamgraph of topics)

- **Data:** documents with a date and one or more topics or themes; derived: a table of (time bin, theme) → strength, where strength is the number of documents or term occurrences; a handful to about a dozen themes (rule of thumb).
- **Task:** summarize how the thematic mix of a collection changes over time; locate when a theme emerges, peaks or fades; relate changes to external events.
- **Mark and channels:** one area mark ("current") per theme flowing left to right along time; the vertical thickness of a current carries its strength at that time; hue carries theme identity; the total width of the river carries the overall volume. The stack is centred on a horizontal axis and has no common baseline.
- **Shows well:** macro trends and the overall volume; in the original formative evaluation the connected currents were easier to follow over time than the same data as a histogram, as judged by its two users (Havre, Hetzler & Nowell 1999).
- **Breaks when:** individual themes must be compared or read: each current sits on the ones below it, so its thickness is an unaligned length on a moving baseline; smooth curves de-emphasise small values and imply gradual change between time bins that the data does not contain; many themes exhaust distinguishable hues.
- **D3:** core. `d3.stack().offset(d3.stackOffsetSilhouette)` for the symmetric river, or `stackOffsetWiggle` with `stackOrderInsideOut` (the pairing the docs recommend for streamgraphs), then `d3.area` with a curve. With either offset the y-axis has no meaningful zero, so omit the y-axis and label the currents directly.
- **Instead:** small-multiple line or area charts, one per theme on a common baseline (each trend readable, the total lost); a stacked area chart on a zero baseline when the total matters most.

## Sentiment timeline (tone over time, emotional arc)

- **Data:** text segments ordered by time or by position in a document; derived: one sentiment score per segment (quantitative, diverging around neutral) from a lexicon or classifier, usually smoothed with a rolling mean.
- **Task:** summarize the trend of tone; locate turning points and extremes; compare the arcs of several texts or sources.
- **Mark and channels:** line mark, or a diverging area around the neutral baseline; horizontal position carries time or narrative position; vertical position carries the score; two hues distinguish positive from negative.
- **Shows well:** the direction and timing of shifts in tone, read as position on a common scale.
- **Breaks when:** the score is taken as measured fact: it is a derived attribute with classifier error, the window width of the smoothing decides which peaks exist, and segments with few words give unstable scores; the chart shows that tone changed and not why.
- **D3:** core. `d3.line` or `d3.area` with `y0` at the neutral value; the rolling mean is computed by hand (or `d3.blur` on the score array). Clip two areas above and below the baseline to colour positive and negative separately.
- **Instead:** annotated text when the reader needs the passages behind a peak; a diverging stacked bar of positive, neutral and negative shares per period when proportions matter more than a mean.

## Annotated text (highlighted text, text heatmap)

- **Data:** the text itself as an ordered sequence of spans (words, sentences) with 1 attribute per span: categorical (entity type, speaker, topic) or quantitative (importance, sentiment, model attention).
- **Task:** locate passages with a property while reading; identify why a derived score is what it is; browse a document for a category.
- **Mark and channels:** each span is a mark in its original reading position; background colour hue carries a category or luminance a magnitude; font size, weight or underline are alternatives.
- **Shows well:** the attribute in full context, with no abstraction away from the wording. Among nine highlighting techniques increasing font size worked best as a single technique (Strobelt et al. 2016).
- **Breaks when:** the text is longer than a screen: there is no overview, so distribution across the document cannot be seen without scrolling; several attributes on the same span interfere, with significant interference between some pairs of techniques (Strobelt et al. 2016); dark backgrounds reduce legibility of the text they mark.
- **D3:** core, in HTML and not SVG, because SVG text does not wrap: join one `span` per token inside a `div` and set `background-color` from a colour scale. Keep luminance contrast between text and the darkest background.
- **Instead:** term distribution plot for an overview of where in a long document the spans fall (trades away the wording); a minimap of the same colours beside the scrolling text combines both.

## Term distribution plot (lexical dispersion plot, TileBars)

- **Data:** one or several documents as token sequences and a small set of terms or term groups; derived: the position of every occurrence, or the count per document segment.
- **Task:** locate where in a text terms occur; compare the distributions of terms; discover passages where several terms co-occur.
- **Mark and channels:** dispersion plot: one tick mark per occurrence, horizontal position for the token offset, one row per term. TileBars: one rectangle per document with length for document length, one row per term set and one cell per segment, colour luminance for the frequency in that segment (Hearst 1995).
- **Shows well:** clustering, gaps and overlap of terms along a document as aligned positions; in TileBars, which of many documents discuss the terms together and where.
- **Breaks when:** many terms are tracked (one row each); ticks of a frequent term merge into a solid band; the plot shows position only, so the context of an occurrence needs a link back to the text.
- **D3:** core. Dispersion: `d3.scaleLinear` over token index, `d3.scaleBand` over terms, one `line` or thin `rect` per occurrence (canvas for many). TileBars: `d3.bin` over token index per term, cells coloured with a sequential scale.
- **Instead:** annotated text for the wording at one location; sentiment timeline or ThemeRiver when the positions aggregate to a trend.

## Term scatterplot (Scattertext, corpus comparison plot)

- **Data:** two categories of documents; derived: per term, its frequency rank in each category and an association score (quantitative, diverging) between the two.
- **Task:** discover which terms distinguish two corpora and which are shared; identify extremes of association.
- **Mark and channels:** one point mark per term; horizontal position carries its frequency rank in one category and vertical position its rank in the other; hue with luminance carries the association; a subset of points carries text labels. Terms characteristic of one category fall in the opposite corners, shared frequent terms in the top right.
- **Shows well:** thousands of terms at once on position channels: the original example plots 2,202 terms and labels 215 (Kessler 2017). Ranks are used in place of log frequency so stop words do not take up most of the axis.
- **Breaks when:** labels are required for most points: only a fraction fit without overlap, so the rest need hover; more than two categories do not fit the two axes; the technique has not been evaluated with users (Kessler 2017).
- **D3:** core. A scatterplot on two rank scales; label placement is by hand (in descending score order, try a few candidate positions around each point and keep the first that overlaps no placed label, testing with `getBBox` or a `d3.quadtree`).
- **Instead:** two ranked term bar charts side by side (few terms, exact values); a dumbbell or slope chart of the terms with the largest rank difference.

## Also in this family

| Chart | Data | Relation to the charts above |
|---|---|---|
| Tag list (alphabetical or sequential tag cloud) | terms + frequency | Word cloud with words in rows in a meaningful order; an ordered list is faster for finding a specific word |
| Grouped word cloud (WordZones, clustered cloud) | terms + frequency + category | Word cloud with related words in separated zones or hues; the category structure becomes readable |
| Comparison cloud, parallel tag clouds | terms + frequency × several corpora | One cloud or one column of sized words per corpus; the term scatterplot does the two-corpus case on position |
| Shaped word cloud | terms + frequency | Word cloud packed into a silhouette; decorative, and adds a shape that encodes nothing |
| Word co-occurrence network | pairs of terms within a window or document + count | Phrase net whose relation is co-occurrence and not a pattern; denser and undirected |
| Collocation or bigram bar chart | adjacent word pairs + count | Ranked term bar chart for pairs; the exact-count alternative to a phrase net |
| Topic proportion chart (stacked area or bars per period) | (time, topic) → share | ThemeRiver on a zero baseline or normalised to 100%; totals or shares on a common baseline |
| Term × document heatmap | term, document → frequency | Matrix view of the bag of words; with rows and columns ordered by clustering it shows which documents share vocabulary |
| Document map (embedding scatterplot) | documents + 2 derived coordinates from dimensionality reduction | One point per document, proximity for similarity; the axes have no meaning and distances are approximate |
| Arc diagram of repetition | sequence + repeated subsequences | Arcs join repeated passages along the text; shows structure of repetition, where the word tree shows wording |
| Sentence tree and double-sided word tree | token sequences | Word tree generalised to both sides of the root or to frequent sequential patterns without a root |
| Word-scale graphic (sparkline in text) | a value series attached to a word | A small chart set inline beside the term it describes; annotated text with a chart as the annotation |
| Transcript or dialogue timeline | utterances with speaker and time | Gantt-like bars per speaker; who spoke when, without the words |

## Sources

- https://www.data-to-viz.com/graph/wordcloud.html — word cloud definition; area and word-length caveats; bar and lollipop as alternatives
- https://datavizcatalogue.com/methods/wordcloud.html — word cloud limitations (long words, ascenders and descenders)
- https://en.wikipedia.org/wiki/Tag_cloud — summaries of Lohmann et al. 2009 and Felix et al. 2018 findings; frequency versus significance weighting; linear and logarithmic size scaling
- https://dataskeptic.com/blog/data-vis/2018/word-clouds-revisited — summary of Felix, Franconeri & Bertini 2018: tasks, design dimensions, ordered lists for search, extra marks for magnitude
- https://www.ischool.berkeley.edu/news/2019/word-clouds-we-cant-make-them-go-away-so-lets-improve-them — Hearst et al. 2019: grouped layouts, criticisms of standard word clouds
- https://www.cg.tuwien.ac.at/courses/InfoVis/HallOfFame/2011/Gruppe05/Homepage/Paper/wordtree-paper-wattenberg.pdf — Wattenberg & Viégas 2008, the word tree paper: suffix tree, square-root font size, branch order, scale and limits
- https://www.cg.tuwien.ac.at/courses/InfoVis/HallOfFame/2011/Gruppe08/Homepage/index.html — phrase net encoding as implemented after van Ham et al.: node size, in/out colour, arrow width, filtering
- https://www.cg.tuwien.ac.at/courses/InfoVis/HallOfFame/2004/05_ThemeRiver/papers/themeriver99.pdf — Havre, Hetzler & Nowell 1999, "ThemeRiver: In Search of Trends, Patterns, and Relationships": metaphor, encoding, formative evaluation against a histogram, interpolation concern
- https://vcg.seas.harvard.edu/publications/20160101-guidelines-for-effective-usage-of-text-highlighting-techniques — Strobelt et al. 2016 abstract: font size best single highlight, interference between pairs
- https://people.ischool.berkeley.edu/~hearst/research/tilebars.html — Hearst, TileBars construction: rectangle, rows, columns, darkness
- https://ar5iv.arxiv.org/html/1703.00565 — Kessler 2017, Scattertext: rank axes, colouring, label heuristic, critique of word clouds, no user evaluation
- https://github.com/jasondavies/d3-cloud — d3-cloud 2.x README: ESM-only, new API, migration from 1.x (1.2.7 README read from the pinned npm package for the 1.x behaviour)
- https://d3js.org/d3-shape/stack — stack orders and offsets for the stream layout
- https://raw.githubusercontent.com/Financial-Times/chart-doctor/main/visual-vocabulary/README.md — checked: the FT Visual Vocabulary has no text charts
- Known through search-result abstracts only, full text not read: van Ham, Wattenberg & Viégas 2009 (phrase nets, IEEE TVCG 15(6)); Felix, Franconeri & Bertini 2018 (IEEE TVCG) beyond the two summaries above
