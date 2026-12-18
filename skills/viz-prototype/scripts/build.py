"""Build the prototype pages in the user's prototypes/ folder (default: ./prototypes).

    python <this skill folder>/scripts/build.py [prototypes-dir] [--title "Hub title"]
    python <this skill folder>/scripts/build.py --vendor page.html [page2.html ...]   # no `markdown` package needed

What it does (rerun after any decisions.md or page change; the .md files stay the source of truth):
- inlines the pinned D3 libraries from ../vendor in place of their jsDelivr <script src> tags, so the pages work offline
  (`--vendor` does only this, for any page);
- inlines feedback.js (next to this script) into every prototype page: <folder>/index.html and <folder>/interactive.html of each
  folder with a decisions.md, and prototypes/link.html (round 3's linked page), so the pages stay self-contained;
- writes <folder>/decisions.html (one question) and prototypes/compare.html (all questions side by side) from each decisions.md;
- writes the hub prototypes/index.html (see "Hub" below). The hub is generated, never hand-written: edits are overwritten.
Only .html and .md files are written into the prototypes folder. Needs the python `markdown` package (`pip install markdown`)
except for `--vendor`.

Hub (prototypes/index.html), generated from the folders that contain a decisions.md:
- one slim top bar and, below it, one full-size iframe holding the selected page; no other text;
- bar group "Question": one pill per folder, in folder-name order, labelled `Q<n>` from the `# Prototype decisions: Q<n>: <question>`
  H1 of its decisions.md (the folder name when the H1 has no Q<n>), the full question as the tooltip. The list of questions is one
  JSON array (`QS`) at the top of the hub's script;
- bar group "View" (when a question is selected): Prototype (<folder>/index.html), Interactive (<folder>/interactive.html, disabled
  and greyed when that file doesn't exist), Decisions (<folder>/decisions.html);
- right-hand group: "Compare all" (compare.html), "Linked" (link.html, only when prototypes/link.html exists), and an
  "Open on its own" link to the page currently shown;
- state lives in the URL hash: #q1 (prototype), #q1/3 (its design 3), #q1/interactive, #q1/decisions, #compare, #link;
  an unknown hash opens the first question; the hash changes with every pill, so a view can be bookmarked or sent;
- compare.html asks the hub (postMessage {viz:"dim"}) to fade its bar while a "Why this design" dialog is open.
Hub title: --title, default "<Project folder> — prototypes" where the project folder is the parent of the prototypes folder
(dashes/underscores become spaces, title-cased).

decisions.md contract (see references/decisions-template.md): `# Prototype decisions: Q<n>: <question>` H1; sections headed
`## N. Name` for N = 1..10 (a missing or mis-numbered one is warned about, and that block is left out of the pages); decision rows
`| P<n> | decision | source |` with source doc/data/assumed/user; section 4 a table `| # | Design | Marks | ... | Principles |` with
1-5 design rows (an error otherwise); section 6 a `- [ ]` checklist; section 7 feedback rows `| Round | Design | Closeness | Status |
Issues |`; the current round from a Status table cell `| **Status** | round N ...` or a bold line `**Status:** round N` (without
either, a warning is printed and the highest feedback round is used). compare.html shows only the current round's stars.
feedback.md / feedback-*.md (written by the feedback pill, one file per page) are never read here: the agent copies their rows
into section 7. The pill's Assumptions panel is built here from the decisions.md next to each page (section 1's persona, need and
task lines plus every row whose source is assumed) and inlined as JSON, so a builder never writes it.

Page contract (index.html of each folder; interactive.html and link.html need only the header and the feedback hooks):
- globals `D` (array of designs, each with a `short` name), `cur` (active index, 0-based, -1 = the All grid) and `show(i)`:
  without them the feedback pill falls back to one design, so the star rating/Delete/Undo apply to a single page-wide design
  and Delete cannot hide anything;
- an `<h1>` or `<header>` with the page's title: the pill's file header and the single-design fallback name come from it;
- nav buttons and All-grid cards carrying `data-design="<n>"` (1-based): without them Delete has nothing to hide;
- `?thumb` in the URL: the page must render the chart only (feedback.js hides header, nav, .cap, .sub and the pill), because
  compare.html embeds every design as `<folder>/index.html?thumb#<n>`; a page that ignores `#<n>` shows the wrong design there;
- hash `#<n>` opens design n (the hub's #q1/3 forwards it).
"""
import argparse, html, json, re, sys
from pathlib import Path

ROOT = Path("prototypes").resolve()
FEEDBACK = Path(__file__).resolve().parent / "feedback.js"
VENDOR = Path(__file__).resolve().parent.parent / "vendor"  # mirrors cdn.jsdelivr.net/npm/<package>@<version>/<path>
MAX_DESIGNS = 5
SECTION_NAMES = ["Domain situation", "Data abstraction", "Task abstraction", "Encoding", "Build", "Open", "Feedback", "Outcome",
                 "Idiom round", "Link round"]
_md = None


def markdown_mod():
    """Import `markdown` only when a page needs it, so `--vendor` works without the package."""
    global _md
    if _md is None:
        try:
            import markdown as m
        except ImportError:
            sys.exit("build.py needs the python package 'markdown' (not installed for this interpreter): pip install markdown"
                     " -- or run it with an interpreter that has it. (build.py --vendor works without it.)")
        _md = m
    return _md


CDN_TAG = re.compile(r'<script\s+src="(https://cdn\.jsdelivr\.net/npm/([^"]+))"\s*>\s*</script>')
MARK = re.compile(r"<script>/\* vi[sz]-feedback \*/.*?</script>|<script src=\"\.\./feedback\.js\"></script>"
                  r"|<script type=\"application/json\" id=\"viz-assumptions\">.*?</script>", re.S)
BLOCKS = [("1.", "Domain"), ("2.", "Data"), ("3.", "Task"), ("4.", "Encoding"), ("5.", "Build"),
          ("9.", "Interaction (idioms)"), ("10.", "Linked views")]
SRCWORD = {"assumed": "assumed", "doc": "from docs", "data": "from data", "user": "confirmed"}
CSS = """
:root{--ink:#1c1c1a;--muted:#6b6b66;--line:#e6e5e1;--doc:#c9c7c0;--data:#7a9cc6;--assumed:#e0a526;--user:#3f9a5b}
*{box-sizing:border-box}body{margin:0;background:#fafaf9;color:var(--ink);font:14px/1.5 'IBM Plex Sans',system-ui,sans-serif}
main{padding:20px 24px 48px}.cols{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(340px,1fr);gap:24px;overflow-x:auto}
.one{max-width:880px;margin:0 auto}
h1{font-size:22px;font-weight:600;margin:0 0 16px;line-height:1.3}h2{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:18px 0 4px}
ul{list-style:none;margin:0;padding:0}li{padding:3px 0 3px 14px;position:relative}
li:before{content:"";position:absolute;left:0;top:10px;width:7px;height:7px;border-radius:50%;background:var(--doc)}
li.data:before{background:var(--data)}li.assumed:before{background:var(--assumed)}li.user:before{background:var(--user)}li.assumed{background:#fdf6e6}
.n{color:var(--muted);font-size:12px;margin-right:4px}.p{display:block;color:var(--muted);font-size:12px}
.check{display:flex;flex-direction:column;gap:8px;margin-top:6px}
.check li{padding:9px 13px;background:#fdf6e6;border:1px solid #f0e2bd;border-left:3px solid var(--assumed);border-radius:8px}
.check li:before{display:none}.check li strong:first-child{color:#8a6400}
.key{color:var(--muted);font-size:12px;margin:0 0 12px}
.key i{display:inline-block;width:7px;height:7px;border-radius:50%;margin:0 4px 0 10px}
code{font-size:12px;background:#f1f0ed;padding:0 3px;border-radius:3px}a{color:inherit}
p.lead{font-size:12px;color:var(--assumed);font-weight:600;margin:12px 0 2px}
details{margin:4px 0 2px}summary{cursor:pointer;color:var(--muted);font-size:12px;list-style:none;padding:2px 0}
summary::-webkit-details-marker{display:none}summary:before{content:"▸ "}details[open] summary:before{content:"▾ "}
.dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px;margin:8px 0}
.dcard{background:#fff;border:1px solid var(--line);border-radius:10px;padding:13px 16px;margin:0}
.dcard.primary{border-color:#bcd9c4;box-shadow:inset 3px 0 0 var(--user)}
.dcard h3{font-size:13px;margin:0 0 10px}
.dd{display:grid;grid-template-columns:116px 1fr;gap:3px 12px;margin:0;padding:5px 0;border-top:1px solid #f2f1ed}
.dcard .dd:first-of-type{border-top:0;padding-top:0}
.dd .k{color:var(--muted);font-size:12px;letter-spacing:.04em;text-transform:uppercase;align-self:start;padding-top:2px}
details.whyd2{margin:7px 0 0}details.whyd2>summary{color:var(--muted);font-size:12px}
table.dtab{width:100%;border-collapse:collapse;margin:4px 0 2px;font-size:13px}
table.dtab td{padding:8px 10px 8px 0;border-top:1px solid #eeede9;vertical-align:top}
table.dtab tr:first-child td{border-top:0}
table.dtab td:first-child{padding-left:12px}
table.dtab td.src{width:84px;white-space:nowrap;padding-top:9px}
table.dtab td.pid{width:40px;white-space:nowrap;color:var(--muted);font-size:12px;font-variant-numeric:tabular-nums}
table.dtab tr.assumed td{background:#fdf6e6;border-top-color:#f6eccf}
table.dtab tr.assumed td:first-child{border-left:3px solid var(--assumed);padding-left:9px}
.srcpill{display:inline-block;font-size:12px;letter-spacing:.03em;text-transform:uppercase;padding:2px 8px;border-radius:999px;color:#fff;font-weight:500}
.srcpill.assumed{background:var(--assumed)}.srcpill.doc{background:#d9d7d1;color:var(--muted)}.srcpill.data{background:var(--data)}.srcpill.user{background:var(--user)}
ul.why{list-style:none;margin:5px 0 0;padding:0}ul.why li{padding:2px 0 2px 13px;position:relative}
ul.why li:before{content:"";position:absolute;left:0;top:9px;width:5px;height:5px;border-radius:50%;background:var(--assumed)}
ul.why .pw{display:block;color:var(--muted);font-size:12px;margin-top:1px}
"""
KEY = ('<p class="key">Source:<i style="background:var(--assumed)"></i>assumed by Claude, check these'
       '<i style="background:var(--doc)"></i>from your docs<i style="background:var(--data)"></i>read from the data<i style="background:var(--user)"></i>confirmed by you</p>')
PAGE = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>{title}</title><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">'
        '<style>{css}</style></head><body><main>{body}</main></body></html>')


def sections(md):
    parts = re.split(r"^## ", md, flags=re.M)
    return {p.split("\n", 1)[0]: p.split("\n", 1)[-1] for p in parts[1:]}


def block(secs, prefix):
    return next((v for k, v in secs.items() if k.startswith(prefix)), "")


def rows(text):
    return [[c.strip() for c in l.strip().strip("|").split("|")] for l in text.splitlines()
            if l.startswith("|") and not re.match(r"^\|[\s:|-]+\|$", l)]


def inline(s):
    s = re.sub(r"~~(.+?)~~", r"<del>\1</del>", s)  # python-markdown has no strikethrough; viz-iterate strikes first versions
    return markdown_mod().markdown(s).removeprefix("<p>").removesuffix("</p>")


def source(cell):
    m = re.match(r"^\**(doc|data|assumed|user)\b", cell, re.I)
    return m.group(1).lower() if m else "assumed"  # an unknown label is a claim nobody checked


def decisions(text):
    """Rows like | P5 | decision | source | -> (id, text, source)."""
    return [(r[0], r[1], source(r[-1])) for r in rows(text) if re.fullmatch(r"P\d+", r[0]) and len(r) >= 3]


def designs(text):
    t = rows(text)
    head = next((r for r in t if len(r) > 1 and r[1] == "Design"), None)
    return [dict(zip(head, r)) for r in t if head and re.fullmatch(r"[1-9]", r[0]) and len(r) == len(head)]


# Why each principle is a rule, from skills/viz-encoding/references/ (perceptual-principles.md, marks-channels.md, viz-effectiveness.md).
GLOSSARY = {
    "effectiveness": "Put the most important attribute on the most accurate channel — position and length are judged most precisely, area/angle/colour much less.",
    "expressiveness": "Match the channel to the data type: ordered data needs an ordered channel, categories an identity channel (hue/shape), so the chart shows all the data and no order that isn't there.",
    "weber": "We judge differences relative to size — a gap is easy to see between short bars, hard between long ones. A common baseline keeps every comparison small and precise.",
    "stevens": "Perceived size follows a power law: area and brightness are underestimated, so magnitudes that must be compared belong on length or position (n≈1), not area.",
    "pop-out": "An item differing in a single channel (colour, size, tilt) is seen instantly, before any search — use it to point the eye at what the task needs.",
    "popout": "An item differing in a single channel (colour, size, tilt) is seen instantly, before any search — use it to point the eye at what the task needs.",
    "separab": "Two channels on one mark can interfere; a separable pair (e.g. position + hue) is read independently, an integral pair isn't.",
    "gestalt": "The eye groups marks before reading any value; make the groups it sees match the groups in the data.",
}
GESTALT = {
    "proximity": "Marks placed close together read as one group — put items to compare next to each other.",
    "similarity": "Marks of the same colour or shape read as one group — same hue = same category.",
    "enclosure": "A shared band, box or shaded region marks a subset as one group.",
    "closure": "A partial or dashed outline still reads as one shape, so gridlines and axes can stay light.",
    "continuity": "Marks along a smooth path read as connected — line charts, ordered axes.",
    "connection": "A line joining marks is the strongest grouping, stronger than colour or proximity.",
}


def principle_why(name):
    """One-line rationale for a principle name, e.g. 'Gestalt proximity' or 'Pop-out'."""
    n = name.strip().lower()
    if n.startswith("gestalt"):
        return next((t for s, t in GESTALT.items() if s in n), GLOSSARY["gestalt"])
    return next((t for k, t in GLOSSARY.items() if n.startswith(k)), "")


def principle_lines(pr):
    """Principles 'Name: how; Name: how' -> a list, each 'Name — how (in this design)' then why the rule exists."""
    out = []
    for p in pr.split(";"):
        p = p.strip()
        if not p:
            continue
        name, _, how = p.partition(":")
        why = principle_why(name)
        out.append(f'<li><b>{inline(name.strip())}</b>{" — " + inline(how.strip()) if how.strip() else ""}'
                   + (f'<span class="pw">{why}</span>' if why else "") + "</li>")
    return f'<ul class="why">{"".join(out)}</ul>' if out else ""


# the section-4 columns that explain a design, in reading order (label, column name)
DETAIL = [("Best for", "Best for"), ("Marks", "Marks"), ("Strongest channel", "Strongest channel"),
          ("Other channels", "Other channels"), ("Trade-off", "Trade-off")]


def design_detail(d, open_why=False):
    """Full explainability for one design: what it is, what it's best at, its trade-off and the principles behind it.

    open_why: show the principle rationale expanded (the compare dialog is itself "why this design");
    on the decisions page it stays collapsed so the long glosses don't bury the decisions.
    """
    out = "".join(f'<div class="dd"><span class="k">{label}</span><span>{inline(d.get(col, ""))}</span></div>'
                  for label, col in DETAIL if d.get(col, "").strip())
    pr = d.get("Principles", "")
    if pr.strip():
        out += (f'<details class="whyd2"{" open" if open_why else ""}>'
                f'<summary>Why these choices</summary>{principle_lines(pr)}</details>')
    return out


PILL = {"assumed": "assumed", "doc": "docs", "data": "data", "user": "you"}
SRC_ORDER = {"assumed": 0, "doc": 1, "data": 2, "user": 3}  # assumed first: what to check rises to the top


def decision_table(decs):
    """One block's decisions as a scannable Source | ID | Decision table, assumed rows first and tinted."""
    rows_html = "".join(
        f'<tr class="{s}"><td class="src"><span class="srcpill {s}">{PILL[s]}</span></td>'
        f'<td class="pid">{i}</td><td>{inline(t)}</td></tr>'
        for i, t, s in sorted(decs, key=lambda r: SRC_ORDER.get(r[2], 9)))  # stable: keeps doc order within a source
    return f'<table class="dtab"><tbody>{rows_html}</tbody></table>'


def overview(folder, link=False):
    md = (folder / "decisions.md").read_text()
    secs = sections(md)
    title = re.search(r"^# (.+)", md, re.M).group(1).replace("Prototype decisions: ", "")
    h = f'<a href="{folder.name}/decisions.html">{title}</a>' if link else title
    out = [f"<section><h1>{h}</h1>"]
    todo = [re.sub(r"^P\d+\s+", "", l[6:]) for l in block(secs, "6.").splitlines() if l.startswith("- [ ]")]
    if todo:
        out.append('<h2>Check first</h2><ul class="check">' + "".join(f"<li>{inline(t)}</li>" for t in todo) + "</ul>")
    for pre, name in BLOCKS:
        text = block(secs, pre)
        design_items = ""
        if pre == "4.":
            cards = "".join(f'<div class="dcard{" primary" if "primary" in d.get("Design", "").lower() else ""}" id="d{d["#"]}">'
                            f'<h3>{d["#"]} · {inline(d.get("Design", ""))}</h3>{design_detail(d)}</div>'
                            for d in designs(text))
            design_items = f'<div class="dgrid">{cards}</div>' if cards else ""
        decs = decisions(text)
        if not (design_items or decs):
            continue
        out.append(f"<h2>{name}</h2>{design_items}")
        if decs:
            out.append(decision_table(decs))
    fb = [r for r in rows(block(secs, "7.")) if r and r[0].isdigit()]
    if fb:
        out.append("<h2>Your feedback</h2><ul>" + "".join(
            f'<li class="user"><span class="n">round {r[0]}</span><b>{r[1]}</b>: {" · ".join(x for x in r[2:] if x)}</li>' for r in fb) + "</ul>")
    return "".join(out) + "</section>"


def inline_vendor(page):
    """Replace each pinned jsDelivr <script src> that has a copy in ../vendor with that copy, inline.

    The page then opens offline and no longer depends on the CDN; the URL stays in data-src as the record of
    which package and version was inlined. A URL with no vendored copy is left as it is and reported.
    """
    s = page.read_text()
    missing = []

    def swap(m):
        f = VENDOR / m.group(2)
        if not f.is_file():
            missing.append(m.group(1))
            return m.group(0)
        return f'<script data-src="{m.group(1)}">' + f.read_text().replace("</script", "<\\/script") + "</script>"

    out = CDN_TAG.sub(swap, s)
    if out != s:
        page.write_text(out)
    for url in missing:
        print(f"not vendored, still loads from the network: {url} ({page})")


def assumptions_of(folder):
    """What a question's prototype rests on, for the pill's Assumptions panel: the read-back's persona, need and task lines
    from section 1, then every decision whose source is assumed (any section). [] when the folder has no decisions.md."""
    f = folder / "decisions.md"
    if not f.is_file():
        return []
    md = f.read_text()
    out = [plain(l.lstrip("- "), 400) for l in block(sections(md), "1.").splitlines()
           if re.match(r"- \*\*(Persona|Real need|Primary task)", l)]
    return out + [f"{i}: {plain(t, 400)}" for i, t, src in decisions(md) if src == "assumed"]


def inline_feedback(page):
    """Replace the old <script src> or a previous inline copy with the current feedback.js, before </body>.
    Also writes the page's assumptions as JSON (id viz-assumptions) for the pill to show next to the chart."""
    s = page.read_text()
    tag = ('<script type="application/json" id="viz-assumptions">' + json.dumps(assumptions_of(page.parent)).replace("</", "<\\/")
           + "</script>\n<script>/* viz-feedback */\n" + FEEDBACK.read_text() + "</script>")
    s = MARK.sub("", s)
    i = s.rindex("</body>")
    page.write_text(s[:i] + tag + s[i:])


CMP_CSS = """
.blk{margin:0 0 28px}.blk>h2{font-size:16px;letter-spacing:0;text-transform:none;color:var(--ink);margin:0 0 2px}
.blk>.sub{color:var(--muted);font-size:12px;margin:0 0 10px}
.grid{display:grid;grid-template-columns:repeat(var(--n),minmax(220px,1fr));gap:12px}
.cell{background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.cell h3{font-size:12px;margin:0 0 6px}.cell ul{font-size:12px}.cell li{padding:2px 0 2px 14px}
.bar{display:flex;height:8px;border-radius:4px;overflow:hidden;background:#eee;margin:2px 0 4px}
.bar span{display:block}.cnt{font-size:12px;color:var(--muted);margin-bottom:6px}
.chip{display:inline-block;font-size:12px;padding:1px 8px;border-radius:999px;background:#f1f0ed;margin:2px 4px 0 0}
.task{font-weight:600;background:#e8eef7}
.row{display:grid;grid-template-columns:150px repeat(var(--n,5),minmax(0,1fr));gap:10px;align-items:start;margin-bottom:14px}
.row>b{font-size:12px;padding-top:4px}
.th{display:block;text-decoration:none;color:inherit;background:#fff;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.th:hover{border-color:#1c1c1a}.fr{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#fafaf9}
.fr iframe{position:absolute;top:0;left:0;width:1440px;height:810px;border:0;transform-origin:0 0;pointer-events:none}
.th .meta{padding:6px 8px;font-size:12px}.th .meta b{display:block}
.r{font-size:12px;font-weight:600;padding:1px 7px;border-radius:999px;margin-left:4px;background:#f1f0ed;color:#1c1c1a}
.r.dead{background:#f3c9d0}.th.deleted{opacity:.45}
.card{display:flex;flex-direction:column;gap:6px}
.whybtn{cursor:pointer;font:inherit;color:var(--muted);text-align:left;background:#fff;border:1px solid var(--line);border-radius:8px;padding:7px 10px}
.whybtn:hover{border-color:#1c1c1a;color:var(--ink)}
dialog.whyd{max-width:620px;width:calc(100% - 32px);max-height:88vh;overflow:auto;border:1px solid var(--line);border-radius:14px;padding:22px 26px 26px;box-shadow:0 24px 64px rgba(0,0,0,.28);color:var(--ink)}
dialog.whyd::backdrop{background:rgba(20,20,18,.45)}
.whyhead{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:8px}
.whyhead h3{font-size:16px;margin:0}
dialog.whyd .x{border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:var(--muted);padding:0 2px}
dialog.whyd .dd{margin:12px 0}dialog.whyd ul.why li{padding:3px 0 3px 15px}
"""


def plain(s, n=110):
    s = re.sub(r"~~.+?~~\s*(→\s*)?|[*`]", "", s)  # plain text shows the current version only
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + "…"


def counts_bar(text):
    c = {"assumed": 0, "doc": 0, "data": 0, "user": 0}
    for _, _, src in decisions(text):
        c[src] += 1
    tot = sum(c.values()) or 1
    bar = "".join(f'<span style="width:{100 * v / tot:.0f}%;background:var(--{k})"></span>' for k, v in c.items() if v)
    return f'<div class="bar">{bar}</div><div class="cnt">' + " · ".join(f"{v} {SRCWORD[k]}" for k, v in c.items() if v) + "</div>"


def decision_list(text):
    items = decisions(text)
    return "<ul>" + "".join(f'<li class="{s}" title="{html_attr(t)}">{plain(t)}</li>' for _, t, s in items) + "</ul>" if items else ""


def html_attr(s):
    return re.sub(r"~~.+?~~\s*(→\s*)?|[*`]", "", s).replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")


STATUS = re.compile(r"\*\*Status(?::\*\*|\*\*\s*[:|])\s*round\s+(\d+)", re.I)  # `| **Status** | round N`, `**Status:** round N`, `**Status**: round N`


def current_round(md, name="decisions.md"):
    """The round from the Status line, or None (with a warning) when there is none."""
    m = STATUS.search(md)
    if not m:
        print(f"{name}: no Status line, falling back to the highest feedback round")
    return int(m.group(1)) if m else None


def feedback_of(md, secs, name="decisions.md"):
    """Section-7 rows | round | design | closeness | status | issues | -> {design#: (closeness, deleted)}."""
    fb = [r for r in rows(block(secs, "7.")) if r and r[0].isdigit() and r[1][:1].isdigit()]
    # only ratings of the page's current round: a revised round reuses design numbers for new designs
    cur = current_round(md, name)
    if cur is None:
        cur = max((int(r[0]) for r in fb), default=0)
    return {r[1].split()[0]: (r[2] if len(r) > 2 else "", len(r) > 3 and r[3].strip().lower() == "deleted")
            for r in fb if int(r[0]) == cur}


def compare(folders):
    data = []
    for f in folders:
        md = (f / "decisions.md").read_text()
        secs = sections(md)
        q = re.search(r"^# (.+)", md, re.M).group(1).replace("Prototype decisions: ", "")
        qid = re.search(r"Q\d", q)
        data.append((f, secs, q, qid.group(0).lower() if qid else f.name, md))
    n = len(data)
    ncols = max([len(designs(block(secs, "4."))) for _, secs, *_ in data] + [1])  # one column per design of the widest question

    def cells(fn):
        return f'<div class="grid" style="--n:{n}">' + "".join(f'<div class="cell"><h3>{q}</h3>{fn(secs)}</div>' for f, secs, q, *_ in data) + "</div>"

    def task(secs):
        t = block(secs, "3.")
        main_rows = [d for d in decisions(t) if "main task" in d[1].lower()] or decisions(t)[:1]
        chips = re.findall(r"\{([^}]+)\}", main_rows[0][1]) if main_rows else []
        return "".join(f'<span class="chip task">{{{c}}}</span>' for c in chips) + counts_bar(t) + decision_list(t)

    out = [KEY,
           '<section class="blk"><h2>1 · Domain situation</h2><p class="sub">Who it is for and which question each prototype answers.</p>',
           cells(lambda s: counts_bar(block(s, "1.")) + decision_list(block(s, "1."))), "</section>",
           '<section class="blk"><h2>2 · Data abstraction</h2><p class="sub">Windows, groupings, derived attributes. Highlighted rows are Claude\'s assumptions to check.</p>',
           cells(lambda s: counts_bar(block(s, "2.")) + decision_list(block(s, "2."))), "</section>",
           '<section class="blk"><h2>2 · Task abstraction</h2><p class="sub">The main task as {action, target}.</p>', cells(task), "</section>",
           '<section class="blk"><h2>3 · Encoding / interaction idiom</h2><p class="sub">The designs per question. Chips name the principles applied; click a design to open it.</p>']
    for f, secs, q, qid, md in data:
        fb = feedback_of(md, secs, f"{f.name}/decisions.md")
        cards = []
        for d in designs(block(secs, "4.")):
            k = d["#"]
            chips = sorted({p.split(":")[0].strip().split(" ")[0] for p in d.get("Principles", "").split(";") if p.strip()})
            close, dead = fb.get(k, ("", False))
            badge = (f' <span class="r">{close}</span>' if close else "") + (' <span class="r dead">deleted</span>' if dead else "")
            cards.append(f'<div class="card">'
                         f'<a class="th{" deleted" if dead else ""}" target="_top" href="index.html#{qid}/{k}" title="{html_attr(d.get("Trade-off", ""))}">'
                         f'<div class="fr"><iframe loading="lazy" tabindex="-1" src="{f.name}/index.html?thumb#{k}"></iframe></div>'
                         f'<div class="meta"><b>{k} · {plain(d.get("Design", ""), 40)}{badge}</b>'
                         + "".join(f'<span class="chip" title="{html_attr(principle_why(c))}">{c}</span>' for c in chips) + "</div></a>"
                         f'<button class="whybtn" type="button" onclick="why(this)">Why this design →</button>'
                         f'<dialog class="whyd"><div class="whyhead"><h3>{k} · {inline(d.get("Design", ""))}</h3>'
                         f'<button class="x" type="button" onclick="this.closest(\'dialog\').close()" aria-label="Close">×</button></div>'
                         f'{design_detail(d, open_why=True)}</dialog>'
                         "</div>")
        out.append(f'<div class="row" style="--n:{ncols}"><b><a href="{f.name}/decisions.html">{q}</a>{counts_bar(block(secs, "4."))}</b>{"".join(cards)}</div>')
    out += ["</section>",
            '<section class="blk"><h2>4 · Algorithm / build</h2><p class="sub">Library, layout and rendering choices.</p>',
            cells(lambda s: counts_bar(block(s, "5.")) + decision_list(block(s, "5."))), "</section>",
            # scale each thumbnail iframe to its card width
            '<script>function why(b){var d=b.nextElementSibling;d.showModal();parent.postMessage({viz:"dim",on:1},"*");'
            'd.addEventListener("close",function(){parent.postMessage({viz:"dim",on:0},"*")},{once:true})}'
            'function fit(){document.querySelectorAll(".fr").forEach(d=>d.firstChild.style.transform=`scale(${d.clientWidth/1440})`)}'
            'addEventListener("resize",fit);fit();'
            'addEventListener("click",e=>{if(e.target.tagName==="DIALOG"){const r=e.target.getBoundingClientRect();'
            'if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});</script>']
    return "".join(out)


HUB_CSS = """
*{box-sizing:border-box}html,body{height:100%}
body{margin:0;display:flex;flex-direction:column;background:#fafaf9;color:#1c1c1a;font:14px/1.4 'IBM Plex Sans',system-ui,sans-serif}
#bar{flex:0 0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;padding:9px 16px;border-bottom:1px solid #e6e5e1;background:#fff;transition:opacity .15s}
#bar .grp{display:flex;align-items:center;gap:4px}#bar .grp.right{margin-left:auto}
#bar .lbl{color:#6b6b66;font-size:12px;letter-spacing:.04em;text-transform:uppercase;margin-right:2px}
#bar button,#bar a{font:inherit;border:1px solid transparent;background:transparent;color:#6b6b66;padding:5px 11px;border-radius:999px;cursor:pointer;text-decoration:none;white-space:nowrap}
#bar button:hover,#bar a:hover{background:#f1f0ed;color:#1c1c1a}
#bar button[aria-current=true]{background:#1c1c1a;color:#fff}
#bar button:disabled{color:#c9c7c0;cursor:default;background:transparent}
#bar a.ext{border-color:#e6e5e1}
#frame{flex:1 1 auto;width:100%;border:0;background:#fafaf9}
"""


def hub_items(folders):
    """One entry per prototype folder: its Qn id, label, full question, folder name, and whether it has an interactive round."""
    out = []
    for f in folders:
        h1 = re.search(r"^# (.+)", (f / "decisions.md").read_text(), re.M).group(1).replace("Prototype decisions: ", "")
        m = re.match(r"(Q\d+)\s*[:.]?\s*(.*)", h1)
        out.append({"id": (m.group(1).lower() if m else f.name), "label": (m.group(1) if m else f.name),
                    "q": (m.group(2) if m else h1), "folder": f.name, "interactive": (f / "interactive.html").exists()})
    return out


def default_title(root):
    """'<Project folder> — prototypes', the project folder being the parent of the prototypes folder."""
    name = re.sub(r"[-_]+", " ", root.parent.name).strip().title() or "Project"
    return f"{name} \u2014 prototypes"


def hub(folders, has_link, title):
    """The navigator that switches between the prototype folders, their interactive/decisions views, compare.html and link.html.

    Written from the folders that exist, so it is always in sync; never hand-write it. Routes on the hash:
    #q1, #q1/3 (design 3), #q1/interactive, #q1/decisions, #compare, #link.
    """
    data = json.dumps({"QS": hub_items(folders), "HAS_LINK": has_link}, ensure_ascii=False).replace("</", "<\\/")
    script = """
const {QS, HAS_LINK} = %s;
const bar = document.getElementById("bar"), frame = document.getElementById("frame");
function parse(){
  const h = (location.hash||"").replace(/^#/,"").toLowerCase();
  if(h==="compare") return {special:"compare"};
  if(h==="link" && HAS_LINK) return {special:"link"};
  const [qid, sub] = h.split("/");
  const q = QS.find(x=>x.id===qid) || QS[0];
  let view="prototype", design="";
  if(sub==="interactive" && q.interactive) view="interactive";
  else if(sub==="decisions") view="decisions";
  else if(/^[1-9][0-9]*$/.test(sub||"")) design=sub;
  return {q, view, design};
}
function srcFor(s){
  if(s.special==="compare") return "compare.html";
  if(s.special==="link") return "link.html";
  const f = s.q.folder;
  if(s.view==="interactive") return f+"/interactive.html";
  if(s.view==="decisions") return f+"/decisions.html";
  return f+"/index.html"+(s.design?("#"+s.design):"");
}
function pill(label, current, onclick, dis, title){
  const b=document.createElement("button"); b.textContent=label; if(title)b.title=title;
  b.setAttribute("aria-current", !!current); if(dis)b.disabled=true; if(onclick)b.onclick=onclick; return b;
}
function go(hash){ location.hash = hash; }
function render(){
  const s = parse(); bar.innerHTML="";
  const q = document.createElement("div"); q.className="grp";
  q.append(Object.assign(document.createElement("span"),{className:"lbl",textContent:"Question"}));
  QS.forEach(x=> q.append(pill(x.label, !s.special && s.q.id===x.id, ()=>go("#"+x.id), false, x.q)));
  bar.append(q);
  if(!s.special){
    const v = document.createElement("div"); v.className="grp";
    v.append(Object.assign(document.createElement("span"),{className:"lbl",textContent:"View"}));
    v.append(pill("Prototype", s.view==="prototype", ()=>go("#"+s.q.id)));
    v.append(pill("Interactive", s.view==="interactive", s.q.interactive?()=>go("#"+s.q.id+"/interactive"):null, !s.q.interactive,
      s.q.interactive?"":"No interactive round for this question"));
    v.append(pill("Decisions", s.view==="decisions", ()=>go("#"+s.q.id+"/decisions")));
    bar.append(v);
  }
  const r = document.createElement("div"); r.className="grp right";
  r.append(pill("Compare all", s.special==="compare", ()=>go("#compare")));
  if(HAS_LINK) r.append(pill("Linked", s.special==="link", ()=>go("#link")));
  const a = document.createElement("a"); a.className="ext"; a.textContent="Open on its own \\u2197";
  a.target="_blank"; a.rel="noopener"; a.href=srcFor(s); r.append(a);
  bar.append(r);
  frame.src = srcFor(s);
}
addEventListener("hashchange", render);
addEventListener("message", e=>{ if(e.data && e.data.viz==="dim") bar.style.opacity = e.data.on?0.15:1; });
render();
""" % data
    body = '<div id="bar"></div><iframe id="frame" title="prototype"></iframe><script>%s</script>' % script
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title>'
            '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">'
            '<style>%s</style></head><body>%s</body></html>' % (html.escape(title), HUB_CSS, body)).replace("\\u2197", "\u2197")


def check_decisions(f):
    """Warn about section headings build.py relies on; return the number of designs in section 4."""
    md = (f / "decisions.md").read_text()
    heads = re.findall(r"^## (.*)$", md, re.M)
    nums = [int(m.group(1)) for h in heads if (m := re.match(r"(\d+)\.\s", h))]
    unnumbered = [h for h in heads if not re.match(r"\d+\.\s", h)]
    missing = [n for n in range(1, len(SECTION_NAMES) + 1) if n not in nums]
    if missing or unnumbered or nums != sorted(nums) or len(nums) != len(set(nums)):
        why = []
        if missing:
            why.append("missing " + ", ".join(f"'## {n}. {SECTION_NAMES[n - 1]}'" for n in missing))
        if unnumbered:
            why.append("not numbered: " + ", ".join(f"'## {h}'" for h in unnumbered))
        if nums != sorted(nums) or len(nums) != len(set(nums)):
            why.append("sections out of order or repeated")
        print(f"{f.name}/decisions.md: section headings must be '## N. Name' for N=1..{len(SECTION_NAMES)} ({'; '.join(why)})")
    return len(designs(block(sections(md), "4.")))


def main(root=None, title=None):
    global ROOT
    ROOT = Path(root).resolve() if root else ROOT
    if not ROOT.is_dir():
        sys.exit(f"build.py: no such folder: {ROOT}")
    folders = sorted(p.parent for p in ROOT.glob("*/decisions.md"))
    markdown_mod()  # fail before touching any page when the package is missing
    bad = [(f.name, n) for f in folders if not 1 <= (n := check_decisions(f)) <= MAX_DESIGNS]
    if bad:
        sys.exit("build.py: expected 1-%d designs in section 4 of each decisions.md, found: %s" % (MAX_DESIGNS, ", ".join(f"{a}: {n}" for a, n in bad)))
    pages = [p for name in ("index.html", "interactive.html") for f in folders if (p := f / name).exists()]
    if (ROOT / "link.html").exists():
        pages.append(ROOT / "link.html")
    for page in pages:
        inline_vendor(page)
        inline_feedback(page)
    for f in folders:
        (f / "decisions.html").write_text(PAGE.format(title=f.name, css=CSS, body=f'<div class="one">{KEY}{overview(f)}</div>'))
    (ROOT / "compare.html").write_text(PAGE.format(title="Compare prototypes", css=CSS + CMP_CSS, body=compare(folders)))
    (ROOT / "index.html").write_text(hub(folders, (ROOT / "link.html").exists(), title or default_title(ROOT)))
    print("built", ", ".join(f.name for f in folders), "+ compare.html + hub")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Build the prototype pages, decisions.html, compare.html and the hub index.html.")
    ap.add_argument("root", nargs="?", default="prototypes", help="the prototypes folder (default: ./prototypes)")
    ap.add_argument("--title", help="hub title (default: '<project folder> \u2014 prototypes')")
    ap.add_argument("--vendor", nargs="+", metavar="PAGE", help="only inline the vendored libraries into these pages (no markdown needed)")
    a = ap.parse_args()
    if a.vendor:
        for f in a.vendor:
            inline_vendor(Path(f))
    else:
        main(a.root, a.title)
