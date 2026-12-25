"""Build the prototype pages in the user's prototypes/ folder (default: ./prototypes).

    python <this skill folder>/scripts/build.py [prototypes-dir] [--title "Hub title"]
    python <this skill folder>/scripts/build.py --vendor page.html [page2.html ...]   # no `markdown` package needed; run from the project root

Each question folder holds ONE prototype (index.html): a single visualization that combines its diagram(s), composition,
idioms and colours to answer the question. There is no gallery of contenders and no separate interactive page.

What it does (rerun after any decisions.md or page change; the .md files stay the source of truth):
- copies the pinned D3 libraries from ../vendor into <prototypes>/vendor and points each page's jsDelivr <script src>
  at that local copy by a relative path, so the pages work offline yet stay small and editable (`--vendor` does only
  this, for any page); the shared vendor/ folder is the one place library code lives, never a blob inside a page;
- writes <folder>/decisions.html (one question) and prototypes/compare.html (all questions side by side) from each decisions.md;
- writes the hub prototypes/index.html (see "Hub" below). The hub is generated, never hand-written: edits are overwritten.
The prototypes folder holds .html and .md files, plus one shared vendor/ of library .js (written by --vendor too). Needs the
python `markdown` package (`pip install markdown`) except for `--vendor`.

Hub (prototypes/index.html), generated from the folders that contain a decisions.md:
- one slim top bar and, below it, one full-size iframe holding the selected page; no other text;
- bar group "Question": one pill per folder, in folder-name order, labelled `Q<n>` from the `# Prototype decisions: Q<n>: <question>`
  H1 of its decisions.md (the folder name when the H1 has no Q<n>), the full question as the tooltip. The list of questions is one
  JSON array (`QS`) at the top of the hub's script;
- bar group "View" (when a question is selected): Prototype (<folder>/index.html), Decisions (<folder>/decisions.html);
- right-hand group: "Compare all" (compare.html), "Linked" (link.html, only when prototypes/link.html exists), and an
  "Open on its own" link to the page currently shown;
- state lives in the URL hash: #q1 (prototype), #q1/decisions, #compare, #link;
  an unknown hash opens the first question; the hash changes with every pill, so a view can be bookmarked or sent;
- compare.html asks the hub (postMessage {viz:"dim"}) to fade its bar while a dialog is open.
Hub title: --title, default "<Project folder> — prototypes" where the project folder is the parent of the prototypes folder
(dashes/underscores become spaces, title-cased).

decisions.md contract (see references/decisions-template.md): `# Prototype decisions: Q<n>: <question>` H1; sections headed
`## N. Name` for N = 1..8 (a missing or mis-numbered one is warned about, and that block is left out of the pages); decision rows
`| P<n> | decision | why | instead of | source |` with source doc/data/assumed/user; a why is one or more
`Principle: reason.` sentences (the names in GLOSSARY), optionally ending `Cost: …` (a why naming no principle is warned
about); instead of reads `alternative. Principle: what it breaks`; section 6 lists open calls as `- [ ] P<n> question`.

decisions.html is one table per question (needs your answer first, then what you see, data, task, build), each row with
its why and the alternative. The page is read-only; each row's "Copy" puts `Q<n> P<n>: decision` on the clipboard.

Page contract (index.html of each folder):
- the page is drawn by the shared page kit (../kit, copied to <prototypes>/kit): a question's src/ imports it and has no
  button, input, heading, axis, arrow glyph, font or font size of its own (warned about, by check_kit);
- the page carries a short title with its unit, and no question headline or caption: the Q<n> label and the full-question
  tooltip in the hub come from decisions.md's H1, not from the page. Keep the question in the <title> element
  (the browser tab) for a bookmarked or standalone page;
- `?thumb` in the URL: the page renders the visualization only (it hides any page chrome that is not the
  visualization — interactive controls, a filter bar), because compare.html embeds each prototype as
  `<folder>/index.html?thumb`.
"""
import argparse, html, json, re, sys
from pathlib import Path

ROOT = Path("prototypes").resolve()
VENDOR = Path(__file__).resolve().parent.parent / "vendor"  # mirrors cdn.jsdelivr.net/npm/<package>@<version>/<path>
SECTION_NAMES = ["Domain situation", "Data abstraction", "Task abstraction", "The visualization", "Build", "Open",
                 "Outcome", "Link"]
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
# a copy inlined by an older build.py, so re-running de-bloats the page back to a relative <script src>
INLINED_TAG = re.compile(r'<script data-src="(https://cdn\.jsdelivr\.net/npm/([^"]+))">.*?</script>', re.S)
BLOCKS = [("1.", "Domain"), ("2.", "Data"), ("3.", "Task"), ("4.", "The visualization"), ("5.", "Build"), ("8.", "Linked views")]
SRCWORD = {"assumed": "assumed", "doc": "from docs", "data": "from data", "user": "confirmed"}
CSS = """
:root{--ink:#1c1c1a;--muted:#6b6b66;--line:#e6e5e1;--doc:#c9c7c0;--data:#7a9cc6;--assumed:#e0a526;--user:#3f9a5b}
*{box-sizing:border-box}body{margin:0;background:#fafaf9;color:var(--ink);font:14px/1.5 'IBM Plex Sans',system-ui,sans-serif}
main{padding:20px 24px 48px}
h1{font-size:22px;font-weight:600;margin:0 0 16px;line-height:1.3}h2{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:18px 0 4px}
ul{list-style:none;margin:0;padding:0}li{padding:3px 0 3px 14px;position:relative}
li:before{content:"";position:absolute;left:0;top:10px;width:7px;height:7px;border-radius:50%;background:var(--doc)}
li.data:before{background:var(--data)}li.assumed:before{background:var(--assumed)}li.user:before{background:var(--user)}li.assumed{background:#fdf6e6}
.n{color:var(--muted);font-size:12px;margin-right:4px}.p{display:block;color:var(--muted);font-size:12px}
.key{color:var(--muted);font-size:12px;margin:0 0 12px}
.key i{display:inline-block;width:7px;height:7px;border-radius:50%;margin:0 4px 0 10px}
code{font-size:12px;background:#f1f0ed;padding:0 3px;border-radius:3px}a{color:inherit}
.srcpill{display:inline-block;font-size:12px;letter-spacing:.03em;text-transform:uppercase;padding:2px 8px;border-radius:999px;color:#fff;font-weight:500}
.srcpill.assumed{background:var(--assumed)}.srcpill.doc{background:#d9d7d1;color:var(--muted)}.srcpill.data{background:var(--data)}.srcpill.user{background:var(--user)}
ul.why{list-style:none;margin:5px 0 8px;padding:0}ul.why li{padding:2px 0 2px 13px;position:relative}
ul.why li:before{content:"";position:absolute;left:0;top:9px;width:5px;height:5px;border-radius:50%;background:var(--assumed)}
ul.why .pw{display:block;color:var(--muted);font-size:12px;margin-top:1px}
p.prin{font-size:12px;color:var(--muted);margin:6px 0 2px}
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
    """Rows like | P5 | decision | why | instead of | source | -> (id, text, source, why, instead).

    A three-column row (an older record) has an empty why.
    """
    out = []
    for r in rows(text):
        if re.fullmatch(r"P\d+", r[0]) and len(r) >= 3:
            why, instead = (r[2:-1] + ["", ""])[:2]
            out.append((r[0], r[1], source(r[-1]), why, instead if instead not in ("-", "–", "—") else ""))
    return out


def inline(s):
    s = re.sub(r"~~(.+?)~~", r"<del>\1</del>", s)  # python-markdown has no strikethrough; viz-iterate strikes first versions
    return markdown_mod().markdown(s).removeprefix("<p>").removesuffix("</p>")


def source(cell):
    m = re.match(r"^\**(doc|data|assumed|user)\b", cell, re.I)
    return m.group(1).lower() if m else "assumed"  # an unknown label is a claim nobody checked


def decisions(text):
    """Rows like | P5 | decision | why | instead of | source | -> (id, text, source, why, instead).

    A three-column row (an older record) has an empty why.
    """
    out = []
    for r in rows(text):
        if re.fullmatch(r"P\d+", r[0]) and len(r) >= 3:
            why, instead = (r[2:-1] + ["", ""])[:2]
            out.append((r[0], r[1], source(r[-1]), why, instead if instead not in ("-", "–", "—") else ""))
    return out


def why_parts(why):
    """'Effectiveness: reason. Cost: x' -> ('Effectiveness', 'reason.', 'x'); each part may be empty."""
    why, _, cost = why.partition("Cost:")
    m = re.match(r"\s*([A-Z][^:.]{2,30}):\s*(.*)", why, re.S)
    return (m.group(1), m.group(2).strip(), cost.strip()) if m else ("", why.strip(), cost.strip())


# The rule, why the eye works that way, and what goes wrong otherwise
# (from skills/viz-encoding/references/: marks-channels.md, perceptual-principles.md, viz-effectiveness.md).
GLOSSARY = {
    "Effectiveness": ("The most important value goes on the channel the eye reads most precisely.",
                      "Position on a shared scale is judged best, then length, then angle and area; colour shade comes near last.",
                      "On area or shade, real differences look smaller than they are or cannot be told apart."),
    "Expressiveness": ("The picture shows what the data is and nothing more: order for ordered values, identity for categories.",
                       "Height and lightness read as more or less, hue reads as which one, without anyone being told.",
                       "Ordered data in different hues loses its order; categories on a ramp gain an order that does not exist."),
    "Stevens": ("Perceived size is not true size.",
                "Length is read almost truly; area (about 0.7 power) and brightness (about 0.5) are underestimated.",
                "Bubbles or shades make real differences look smaller."),
    "Weber": ("Differences are seen relative to size, not in absolute terms.",
              "The smallest visible difference is a fixed share of the magnitude, so a common baseline or reference line helps.",
              "A small gap between two big shapes disappears."),
    "Pop-out": ("A mark that differs in one channel is seen before any search.",
                "Colour, size or tilt are picked up across the whole view at once.",
                "A target defined by two channels together has to be searched mark by mark."),
    "Separability": ("Two values on one mark are read apart only if their channels do not interfere.",
                     "Position and hue stay independent; width and height fuse into one shape.",
                     "The reader cannot answer about one value without the other getting in the way."),
    "Gestalt proximity": ("Things close together read as one group.",
                          "The eye groups marks before it reads any value, and distance is a first cue.",
                          "Items to compare look unrelated, or strangers look related."),
    "Gestalt similarity": ("The same colour or shape reads as the same kind.",
                           "The eye collects look-alikes even when they are far apart.",
                           "One colour meaning two things joins what does not belong together."),
    "Gestalt enclosure": ("A shared box or band marks its contents as one set.",
                          "A boundary usually wins over closeness and colour.",
                          "A figure with no frame of its own is read as part of its neighbour."),
    "Gestalt continuity": ("Points along a smooth path read as one thing.",
                           "The eye follows the direction a line is already going.",
                           "Loose points must be joined in the head, and crossing series swap."),
    "Gestalt connection": ("A line joining two marks groups them more strongly than colour or closeness.",
                           "A drawn link is read as a relation without any legend.",
                           "The reader matches by colour or position, which is slower and can go wrong."),
    "Gestalt closure": ("The eye completes a partial outline.",
                        "It fills small gaps, so dashed and light guides are enough.",
                        "Full boxes and heavy grids compete with the data."),
    "Gestalt": ("The eye groups marks before reading any value.",
                "Grouping comes from closeness, likeness, frames and connecting lines.",
                "The groups that are seen do not match the groups in the data."),
    "Eyes over memory": ("Compare things that are visible together, not one against a memory of the other.",
                         "Moving the eyes is cheap; visual working memory holds very little.",
                         "Switching views or carrying a value across the page loses it."),
    "Linked views": ("What is picked in one view shows in the others.",
                     "The page does the matching, so the reader does not.",
                     "A date or name is held in mind while searching the second view."),
    "Superimpose": ("A few series that are compared at the same x share one frame.",
                    "On one axis the gap and the crossing are seen directly.",
                    "Many layers tangle; separate panels make the same-date comparison a long eye movement."),
    "Overview": ("Overview first, zoom and filter, then details on demand.",
                 "Seeing the whole tells the reader where to look closer.",
                 "Starting in the detail hides the pattern."),
    "Details on demand": ("Exact figures appear when asked for.",
                          "Text competes with marks for the same attention.",
                          "Labels everywhere hide the shape they describe."),
    "Semantic zoom": ("Zooming changes what a mark stands for, not only its size.",
                      "The number of marks stays within what the eye can tell apart.",
                      "Thousands of fine marks become noise, or zooming in shows nothing new."),
    "Integrity": ("A drawn number means what the reader takes it to mean: aggregation, unit, window, gaps.",
                  "A finished chart is trusted, and nobody recomputes it.",
                  "A clean picture states something false."),
    "Task": ("Every mark and control serves what the reader has to do: compare, locate, follow a trend.",
             "Each extra element costs attention that the answer needs.",
             "The answer is on the page but has to be hunted for."),
}
PRINCIPLE = re.compile(r"(?:^|(?<=[.;?] ))(" + "|".join(sorted(GLOSSARY, key=len, reverse=True)) + r"):\s*")


def principle_why(name):
    """The rule behind a principle name; '' when the glossary has none."""
    n = name.strip().lower()
    n = {"position": "effectiveness", "linked": "linked views"}.get(n.split(" ")[0], n)  # names older records use
    return next((v[0] for k, v in GLOSSARY.items() if n == k.lower()), "")


def why_parts(why):
    """'Intro. Weber: a. Task: b. Cost: c' -> ([('', 'Intro.'), ('Weber', 'a.'), ('Task', 'b.')], 'c')."""
    why, _, cost = why.partition("Cost:")
    bits = PRINCIPLE.split(why.strip())
    parts = [("", bits[0].strip())] + [(n, t.strip()) for n, t in zip(bits[1::2], bits[2::2])]
    return [p for p in parts if any(p)], cost.strip()


def principles_of(text):
    """The `**Principles:** Name: how; …` line of section 4 -> [(name, how), …]."""
    m = re.search(r"\*\*Principles:\*\*\s*(.+)", text)
    if not m:
        return []
    out = []
    for p in m.group(1).split(";"):
        p = p.strip()
        if p:
            name, _, how = p.partition(":")
            out.append((name.strip(), how.strip()))
    return out


def principle_lines(prins):
    """[(name, how), …] -> a <ul> each 'Name — how' then why the rule exists."""
    out = []
    for name, how in prins:
        why = principle_why(name)
        out.append(f'<li><b>{inline(name)}</b>{" — " + inline(how) if how else ""}'
                   + (f'<span class="pw">{why}</span>' if why else "") + "</li>")
    return f'<ul class="why">{"".join(out)}</ul>' if out else ""


SRC_ORDER = {"assumed": 0, "doc": 1, "data": 2, "user": 3}  # assumed first: what to check rises to the top


DEC_CSS = """
.dec{max-width:1240px;margin:0 auto}
.top{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start;margin-bottom:14px}.top>div:first-child{flex:1 1 320px}
.top .th{flex:0 1 520px;width:520px}
.tally{display:flex;flex-wrap:wrap;gap:8px}
.tally span{background:#fff;border:1px solid var(--line);border-radius:10px;padding:6px 12px;font-size:12px;color:var(--muted)}
.tally b{display:block;font-size:22px;color:var(--ink);font-weight:600}
table.why{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line);table-layout:fixed}
table.why th,table.why td{text-align:left;vertical-align:top;padding:10px 12px;border-top:1px solid var(--line);overflow-wrap:break-word}
table.why thead th{font-size:12px;color:var(--muted);font-weight:500;border-top:0}
table.why tr.grp th{background:#f1f0ed;font-size:12px;letter-spacing:.06em;text-transform:uppercase;padding:6px 12px}
table.why tr.open td{background:#fdf6e6}
.meta{display:flex;gap:6px;align-items:center;margin-top:5px;color:var(--muted);font-size:12px}
.ask{display:block;margin-top:6px;font-weight:600;color:#8a6400}
.pt{margin-bottom:8px}
.pr summary{display:inline-block;list-style:none;font-size:12px;font-weight:600;background:#e8eef7;border-radius:999px;padding:1px 9px;margin-bottom:3px;cursor:pointer}
.pr summary::-webkit-details-marker{display:none}.pr summary:after{content:" +";color:var(--muted)}.pr[open] summary:after{content:" –"}
.pr dl{margin:2px 0 6px;padding:8px 10px;background:#f2f5fa;border-radius:8px;color:var(--ink)}.pr dt:first-child{margin-top:0}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin:6px 0 16px}
.cards>div{background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 14px;font-size:13px}
.cards h3{font-size:14px;margin:0 0 4px}.cards p{margin:4px 0}.cards p:last-child{font-size:12px;color:var(--muted)}
.cost{display:block;margin-top:5px;color:#8a6400}.cost:before{content:"Trade-off: ";font-weight:600}
.none{color:#a33}.alt{color:var(--muted)}
.copy{font:inherit;font-size:12px;border:1px solid var(--line);background:#fff;color:var(--muted);border-radius:999px;width:100%;padding:2px 0;cursor:pointer}
.copy:hover{color:var(--ink);border-color:var(--ink)}
dl{font-size:12px}dt{font-weight:600;margin-top:6px}dd{margin:0}
@media(max-width:800px){table.why{table-layout:auto}table.why thead{display:none}table.why td{display:block;border-top:0}table.why tr{display:block;border-top:1px solid var(--line)}table.why tr.grp th{display:block}}
"""
# execCommand, not navigator.clipboard: the page opens from disk and inside the hub's frame
COPY_JS = """
document.querySelectorAll('.copy').forEach(b=>b.onclick=()=>{
  const t=document.createElement('textarea'); t.value=b.dataset.copy; document.body.append(t); t.select();
  const ok=document.execCommand('copy'); t.remove();
  b.textContent=ok?'Copied':'Copy failed'; setTimeout(()=>b.textContent='Copy',1500);
});
"""
GROUPS = [("4.", "What you see, and why"), ("2.", "The numbers behind it"), ("1.", "Who and what question"),
          ("3.", "Who and what question"), ("5.", "Build"), ("8.", "Linked views")]
PILL = {"assumed": "assumed", "doc": "docs", "data": "data", "user": "you asked"}


def chip(name):
    """A principle chip that opens to the rule, its reason and what breaks without it."""
    rule, reason, otherwise = GLOSSARY[name]
    return (f'<details class="pr"><summary>{name}</summary><dl><dt>The rule</dt><dd>{rule}</dd>'
            f'<dt>Why</dt><dd>{reason}</dd><dt>Otherwise</dt><dd>{otherwise}</dd></dl></details>')


def why_cell(why):
    parts, cost = why_parts(why)
    if not (parts or cost):
        return '<span class="none">No reason recorded</span>'
    return ("".join(f'<div class="pt">{chip(n) if n else ""}{inline(t[:1].upper() + t[1:])}</div>' for n, t in parts)
            + (f'<span class="cost">{inline(cost)}</span>' if cost else ""))


def decision_row(d, ask, qid):
    i, text, src, why, instead = d
    ref = html_attr(f"{qid} {i}: {plain(text, 10_000)}")
    return (f'<tr class="{"open" if ask else ""}"><td>{inline(text)}'
            + (f'<span class="ask">{inline(ask)}</span>' if ask else "")
            + f'<span class="meta"><span class="srcpill {src}">{PILL[src]}</span>{i}</span></td>'
            f'<td>{why_cell(why)}</td><td class="alt">{why_cell(instead) if instead else "–"}</td>'
            f'<td><button type="button" class="copy" data-copy="{ref}" aria-label="Copy {i}">Copy</button></td></tr>')


def decisions_page(folder):
    md = (folder / "decisions.md").read_text()
    secs = sections(md)
    title = re.search(r"^# (.+)", md, re.M).group(1).replace("Prototype decisions: ", "")
    asks = dict(re.findall(r"^- \[ \] (P\d+)\s+(.*)", block(secs, "6."), re.M))
    groups = {}
    for pre, name in GROUPS:
        groups.setdefault(name, []).extend(decisions(block(secs, pre)))
    every = [d for ds in groups.values() for d in ds]
    waiting = [d for d in every if d[0] in asks]
    groups = {"Needs your answer": waiting, **{n: [d for d in ds if d[0] not in asks] for n, ds in groups.items()}}

    costs = sum(bool(why_parts(d[3])[1]) for d in every)
    tally = [(len(waiting), "need your answer"), (costs, "have a trade-off"),
             (sum(d[2] == "user" for d in every), "you asked for"),
             (sum(d[2] == "assumed" for d in every), "Claude assumed")]
    thumb = (f'<a class="th" target="_top" href="../index.html#{title.split(":")[0].lower()}" title="Open the prototype">'
             '<div class="fr"><iframe tabindex="-1" src="index.html?thumb"></iframe></div></a>'
             if (folder / "index.html").exists() else "")
    out = [f'<div class="dec"><div class="top"><div><h1>{inline(title)}</h1><div class="tally">'
           + "".join(f"<span><b>{n}</b>{t}</span>" for n, t in tally) + f"</div></div>{thumb}</div>",
           '<table class="why"><colgroup><col style="width:26%"><col style="width:41%"><col><col style="width:96px"></colgroup>'
           "<thead><tr><th>Decision</th><th>Why it works for the reader</th><th>Why not the other way</th><th>Copy</th></tr></thead><tbody>"]
    for name, ds in groups.items():
        if ds:
            out.append(f'<tr class="grp"><th colspan="4">{name}</th></tr>')
            out += [decision_row(d, asks.get(d[0], ""), title.split(":")[0]) for d in sorted(ds, key=lambda d: SRC_ORDER[d[2]])]
    out.append("</tbody></table>")
    used = {}
    for d in every:
        for n in {n for cell in d[3:5] for n, _ in why_parts(cell)[0] if n}:
            used.setdefault(n, []).append(d[0])
    if used:
        out.append('<h2>The principles behind this design</h2><div class="cards">'
                   + "".join(f"<div><h3>{n}</h3><p>{GLOSSARY[n][0]}</p><p>{GLOSSARY[n][1]}</p>"
                             f"<p><b>Otherwise:</b> {GLOSSARY[n][2]}</p><p>Used in {', '.join(ids)}</p></div>"
                             for n, ids in sorted(used.items(), key=lambda kv: -len(kv[1]))) + "</div>")
    prins = principle_lines(principles_of(block(secs, "4.")))  # older records keep their reasons in this one line
    if prins:
        out.append("<h2>Principles</h2>" + prins)
    out.append('</div><script>function fit(){document.querySelectorAll(".fr").forEach(d=>d.firstChild.style.transform=`scale(${d.clientWidth/1440})`)}'
               f'addEventListener("resize",fit);fit();{COPY_JS}</script>')
    return "".join(out)


def vendorize(page):
    """Point each pinned jsDelivr <script> at a local copy in <prototypes>/vendor, loaded by a relative src.

    Copies the needed file from this skill's ../vendor into <prototypes>/vendor once (keeping its
    <pkg>@<ver>/<path> subpath), then rewrites both a CDN <script src> and any copy an older build.py inlined
    (<script data-src>) to <script src="<rel>/vendor/<pkg>@<ver>/<path>">. The page then opens from disk
    offline, yet stays small and editable because the library is a sibling file, not a blob inside it. Re-runs
    are idempotent: a tag already pointing at vendor/ matches neither pattern. A URL with no vendored copy is
    left as it is and reported.
    """
    s = page.read_text()
    prefix = "vendor/" if page.parent == ROOT else "../vendor/"  # folder pages sit one level below prototypes/
    missing = []

    def swap(m):
        sub = m.group(2)  # <pkg>@<ver>/<path>, the subpath under both ../vendor and prototypes/vendor
        src = VENDOR / sub
        if not src.is_file():
            missing.append(m.group(1))
            return m.group(0)
        dest = ROOT / "vendor" / sub
        if not dest.is_file():
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(src.read_bytes())
        return f'<script src="{prefix}{sub}"></script>'

    out = INLINED_TAG.sub(swap, CDN_TAG.sub(swap, s))
    if out != s:
        page.write_text(out)
    for url in missing:
        print(f"not vendored, still loads from the network: {url} ({page})")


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
.row{display:grid;grid-template-columns:200px minmax(0,1fr) minmax(0,1.1fr);gap:16px;align-items:start;margin-bottom:18px}
.row>.lab{font-size:12px}.row>.lab b{display:block;margin-bottom:4px}
.th{display:block;text-decoration:none;color:inherit;background:#fff;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.th:hover{border-color:#1c1c1a}.fr{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#fafaf9}
.fr iframe{position:absolute;top:0;left:0;width:1440px;height:810px;border:0;transform-origin:0 0;pointer-events:none}
"""


def plain(s, n=110):
    s = re.sub(r"~~.+?~~\s*(→\s*)?|[*`]", "", s)  # plain text shows the current version only
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + "…"


def counts_bar(text):
    c = {"assumed": 0, "doc": 0, "data": 0, "user": 0}
    for d in decisions(text):
        c[d[2]] += 1
    tot = sum(c.values()) or 1
    bar = "".join(f'<span style="width:{100 * v / tot:.0f}%;background:var(--{k})"></span>' for k, v in c.items() if v)
    return f'<div class="bar">{bar}</div><div class="cnt">' + " · ".join(f"{v} {SRCWORD[k]}" for k, v in c.items() if v) + "</div>"


def decision_list(text):
    items = decisions(text)
    return "<ul>" + "".join(f'<li class="{s}" title="{html_attr(t)}">{plain(t)}</li>' for _, t, s, *_ in items) + "</ul>" if items else ""


def html_attr(s):
    return re.sub(r"~~.+?~~\s*(→\s*)?|[*`]", "", s).replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")


def compare(folders):
    data = []
    for f in folders:
        md = (f / "decisions.md").read_text()
        secs = sections(md)
        q = re.search(r"^# (.+)", md, re.M).group(1).replace("Prototype decisions: ", "")
        qid = re.search(r"Q\d", q)
        data.append((f, secs, q, qid.group(0).lower() if qid else f.name, md))
    n = len(data)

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
           '<section class="blk"><h2>3 · The visualization</h2><p class="sub">One prototype per question — the combined diagram, composition and idioms. Chips name the principles applied; click to open it.</p>']
    for f, secs, q, qid, md in data:
        prins = principles_of(block(secs, "4."))
        names = [name for name, _ in prins] + [n for d in decisions(block(secs, "4.")) for n, _ in why_parts(d[3])[0]]
        chips = sorted({name for name in names if name})
        thumb = (f'<a class="th" target="_top" href="index.html#{qid}" title="{html_attr(q)}">'
                 f'<div class="fr"><iframe loading="lazy" tabindex="-1" src="{f.name}/index.html?thumb"></iframe></div></a>')
        lab = (f'<div class="lab"><b><a href="{f.name}/decisions.html">{q}</a></b>'
               + counts_bar(block(secs, "4."))
               + "".join(f'<span class="chip" title="{html_attr(principle_why(c))}">{c}</span>' for c in chips) + "</div>")
        out.append(f'<div class="row">{lab}{thumb}<div>{decision_list(block(secs, "4."))}</div></div>')
    out += ["</section>",
            '<section class="blk"><h2>4 · Build</h2><p class="sub">Library, layout and rendering choices.</p>',
            cells(lambda s: counts_bar(block(s, "5.")) + decision_list(block(s, "5."))), "</section>",
            # scale each thumbnail iframe to its card width
            '<script>function fit(){document.querySelectorAll(".fr").forEach(d=>d.firstChild.style.transform=`scale(${d.clientWidth/1440})`)}'
            'addEventListener("resize",fit);fit();</script>']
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
    """One entry per prototype folder: its Qn id, label, full question and folder name."""
    out = []
    for f in folders:
        h1 = re.search(r"^# (.+)", (f / "decisions.md").read_text(), re.M).group(1).replace("Prototype decisions: ", "")
        m = re.match(r"(Q\d+)\s*[:.]?\s*(.*)", h1)
        out.append({"id": (m.group(1).lower() if m else f.name), "label": (m.group(1) if m else f.name),
                    "q": (m.group(2) if m else h1), "folder": f.name})
    return out


def default_title(root):
    """'<Project folder> — prototypes', the project folder being the parent of the prototypes folder."""
    name = re.sub(r"[-_]+", " ", root.parent.name).strip().title() or "Project"
    return f"{name} \u2014 prototypes"


def hub(folders, has_link, title):
    """The navigator that switches between the prototype folders, their decisions views, compare.html and link.html.

    Written from the folders that exist, so it is always in sync; never hand-write it. Routes on the hash:
    #q1, #q1/decisions, #compare, #link.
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
  const view = sub==="decisions" ? "decisions" : "prototype";
  return {q, view};
}
function srcFor(s){
  if(s.special==="compare") return "compare.html";
  if(s.special==="link") return "link.html";
  const f = s.q.folder;
  if(s.view==="decisions") return f+"/decisions.html";
  return f+"/index.html";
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
    """Warn about section headings build.py relies on, and about decisions that argue from no principle."""
    md = (f / "decisions.md").read_text()
    bare = [d[0] for d in decisions(md) if not any(n for n, _ in why_parts(d[3])[0])]
    if bare:
        print(f"{f.name}/decisions.md: no principle in the why of {', '.join(bare)}")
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


KIT_IMPORT = re.compile(r"""from\s*["'][./]+/kit/kit(?:\.tsx?)?["']""")
# a scale that places marks on a number line; band, point, ordinal and sequential scales need no axis
POSITION_SCALE = re.compile(r"\bscale(?:Linear|Time|Utc|Log|Sqrt|Pow)\b")
OWN_CHROME = [
    ("control", re.compile(r"""<(?:button|select|input|fieldset)\b|(?:createElement|append|insert|join)\(\s*["'](?:xhtml:)?(?:button|select|input|fieldset)["']""")),
    ("heading", re.compile(r"""<h[1-6]\b|(?:createElement|append|insert|join)\(\s*["'](?:xhtml:)?h[1-6]["']""")),
    ("axis", re.compile(r"""\baxis(?:Left|Right|Top|Bottom)\(""")),
    ("arrow glyph", re.compile("[\u2190-\u2193\u25b2\u25bc]|\\\\u(?:219[0-3]|25[bB][2cC])")),
    ("font or font size", re.compile(r"""font-(?:size|family)|fontSize|fontFamily|@font-face|\bfont\s*:""")),
]


def check_kit(f):
    """Warn when a question's source skips the shared page kit or draws page furniture the kit owns."""
    if not (f / "src").is_dir():
        return
    files = [p for p in sorted(f.glob("src/**/*")) if p.suffix in (".ts", ".js", ".css") and ".test." not in p.name]
    files += [f / "app.html"] if (f / "app.html").exists() else []
    texts = {p: p.read_text() for p in files}
    if not any(KIT_IMPORT.search(t) for t in texts.values()):
        print(f"{f.name}: does not use the page kit (import {{ page }} from \"../../kit/kit\")")
    elif any(POSITION_SCALE.search(t) for t in texts.values()) and not any(".axis(" in t for t in texts.values()):
        print(f"{f.name}: no axis (ui.axis); a quantitative chart needs one")
    for p, t in texts.items():
        own = [name for name, rx in OWN_CHROME if rx.search(t)]
        if own:
            print(f"{p.relative_to(f.parent)}: own {', '.join(own)}; the page kit provides these")


def main(root=None, title=None):
    global ROOT
    ROOT = Path(root).resolve() if root else ROOT
    if not ROOT.is_dir():
        sys.exit(f"build.py: no such folder: {ROOT}")
    folders = sorted(p.parent for p in ROOT.glob("*/decisions.md"))
    markdown_mod()  # fail before touching any page when the package is missing
    for f in folders:
        check_decisions(f)
        check_kit(f)
    pages = [p for f in folders if (p := f / "index.html").exists()]
    if (ROOT / "link.html").exists():
        pages.append(ROOT / "link.html")
    for page in pages:
        vendorize(page)
    for f in folders:
        (f / "decisions.html").write_text(PAGE.format(title=f.name, css=CSS + CMP_CSS + DEC_CSS, body=decisions_page(f)))
    (ROOT / "compare.html").write_text(PAGE.format(title="Compare prototypes", css=CSS + CMP_CSS, body=compare(folders)))
    (ROOT / "index.html").write_text(hub(folders, (ROOT / "link.html").exists(), title or default_title(ROOT)))
    print("built", ", ".join(f.name for f in folders), "+ compare.html + hub")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Build the prototype pages, decisions.html, compare.html and the hub index.html.")
    ap.add_argument("root", nargs="?", default="prototypes", help="the prototypes folder (default: ./prototypes)")
    ap.add_argument("--title", help="hub title (default: '<project folder> \u2014 prototypes')")
    ap.add_argument("--vendor", nargs="+", metavar="PAGE", help="only point these pages at the shared vendor/ library copies (no markdown needed)")
    a = ap.parse_args()
    if a.vendor:
        for f in a.vendor:
            vendorize(Path(f))
    else:
        main(a.root, a.title)
