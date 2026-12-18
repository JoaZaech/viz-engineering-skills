// Feedback pill for viz-prototype pages; build.py inlines this file into every prototype index.html. Needs the page globals D, cur and show(i).
// Each design gets a 1–5 star closeness rating (how close it is to what the user imagined) and issue tags; one design per page can be marked
// "Closest" (the pairwise signal: it beats every other design shown). Pin mode: click any mark, label or region and the pill records the design,
// the element and its data value, so the user says "this one" without describing it; the words about it go in the chat. The page's assumptions
// (build.py inlines them as JSON, id viz-assumptions) open in a panel beside the chart. Delete hides a design from the page —
// its nav entry and All-grid card (both carry data-design="<n>", 1-based) and the active view — while keeping it in the record; "Show deleted" brings them back.
// No server and no browser storage: the ratings live in memory for as long as the page is open. "Download" saves them as a file named after
// the page (feedback.md for index.html, feedback-<page>.md for interactive.html, link.html, ...) that the user drops into prototypes/<folder>/
// (link.html's feedback-link.md into prototypes/); "Copy" puts the same table on the clipboard to paste into the chat. Closing the page with
// ratings that are neither downloaded nor copied asks for confirmation. Works from file://.
(() => {
  // ?thumb = thumbnail mode for compare.html: chart only, no header, captions, nav or feedback
  if (new URLSearchParams(location.search).has("thumb")) {
    const st = document.createElement("style");
    st.textContent = "header,nav,.cap,.sub,#fb{display:none!important}main{padding:12px 20px!important}";
    document.head.append(st);
    return;
  }
  // One file per page. index.html (or a folder URL with no file name) -> feedback.md; any other page (interactive.html, link.html, ...) ->
  // feedback-<name>.md, so one page's download never overwrites another's. link.html lives in prototypes/, so its file is prototypes/feedback-link.md.
  const dir = decodeURIComponent(location.pathname.split("/").slice(-2, -1)[0] || "prototype");
  const base = decodeURIComponent(location.pathname.split("/").pop() || "");
  const main = base === "" || base.toLowerCase() === "index.html";
  const FILE = main ? "feedback.md" : "feedback-" + base.replace(/\.[^.]*$/, "") + ".md";
  const WHO = dir + (main ? "" : "/" + base);
  const TAGS = ["Wrong chart type", "Hard to read", "Too busy", "Headline off", "Colours", "Missing context"];
  let dirty = false; // ratings changed since the last Download or Copy
  const save = () => { dirty = true; };
  function table() {
    const rows = Object.keys(st).sort((a, b) => a - b).filter(k => st[k].stars || st[k].deleted || st[k].closest || (st[k].tags || []).length)
      .map(k => `| ${k} ${st[k].name} | ${st[k].stars ? st[k].stars + "/5" : ""} | ${st[k].deleted ? "deleted" : st[k].closest ? "closest" : ""} | ${(st[k].tags || []).join(", ")} |`);
    const pinRows = pins.map((p, n) => `| ${n + 1} | ${p.design < 0 ? "All grid" : (p.design + 1) + " " + D2[p.design].short} | ${p.el} | ${p.data} |`);
    return `| Design | Closeness | Status | Issues |\n|---|---|---|---|\n${rows.join("\n")}`
      + (pinRows.length ? `\n\nPins (the user pointed at these):\n\n| Pin | Design | Element | Data |\n|---|---|---|---|\n${pinRows.join("\n")}` : "");
  }
  function fileText() {
    return `# Feedback: ${WHO}\n\n${document.querySelector("h1")?.textContent || ""}\n\nWritten by the feedback pill, updated ${new Date().toISOString()}. Closeness is the user's 1–5 star rating of how close each design is to what they want; a "deleted" status means the user hid it as a wrong direction, "closest" that it is the one closest to what they want. Pins name the element the user pointed at, with its data value. The agent copies these into section 7 of decisions.md with the round number.\n\n${table()}\n`;
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([fileText()], { type: "text/markdown" }));
    a.download = FILE; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    dirty = false; downloaded = true; render();
  }
  addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  let downloaded = false, copied = false, showDeleted = false, tagsOpen = false, pinMode = false, assumeOpen = false;
  const pins = []; // {design, el, data, x, y}: elements the user pointed at
  let assumptions = []; try { assumptions = JSON.parse(document.getElementById("viz-assumptions")?.textContent || "[]"); } catch {}
  // A multi-design index.html defines the globals D (the design list) and cur (the active index); a single-design
  // interactive.html or link.html doesn't, so fall back to one design and index 0. typeof reads the lexical global without redeclaring it.
  const D2 = (typeof D !== "undefined" && Array.isArray(D)) ? D
    : [{ short: (document.querySelector("header")?.textContent || document.title || "Design").trim() }];
  const curNow = () => (typeof cur !== "undefined" ? cur : 0);
  const st = {};

  const css = document.createElement("style");
  css.textContent = `
  #fb{position:fixed;right:24px;bottom:24px;z-index:10;display:flex;flex-direction:column;align-items:flex-end;gap:6px;font:500 12px system-ui,sans-serif;font-family:inherit}
  #fb .row{display:flex;gap:4px;padding:5px;background:#fff;border:1px solid #e6e5e1;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.08)}
  #fb .tags{flex-wrap:wrap;justify-content:flex-end;max-width:360px;border-radius:14px}
  #fb button{font:inherit;border:0;background:transparent;color:#6b6b66;padding:6px 11px;border-radius:999px;cursor:pointer;white-space:nowrap}
  #fb button:hover{background:#f1f0ed;color:#1c1c1a}
  #fb button[aria-pressed=true]{background:#1c1c1a;color:#fff}
  #fb button.drop[aria-pressed=true]{background:#c4314b}
  #fb .stars{display:flex;align-items:center}
  #fb .star{padding:4px 1px;font-size:16px;line-height:1;color:#d8a93a}
  #fb .star:hover,#fb .star[aria-pressed=true]{background:transparent;color:#d8a93a}
  #fb .lbl{align-self:center;color:#6b6b66;padding:0 6px}
  #fb .row{flex-wrap:wrap;justify-content:flex-end;max-width:min(720px,92vw);border-radius:18px}
  #fb .panel{max-width:min(420px,92vw);max-height:46vh;overflow:auto;padding:10px 14px;background:#fff;border:1px solid #e6e5e1;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.08);font-weight:400;color:#1c1c1a}
  #fb .panel b{display:block;margin-bottom:4px}#fb .panel ul{margin:0;padding-left:16px}#fb .panel li{margin:3px 0}
  .fb-pin{position:absolute;z-index:9;width:20px;height:20px;border-radius:50%;background:#c4314b;color:#fff;font:600 12px/20px system-ui,sans-serif;text-align:center;pointer-events:none;box-shadow:0 0 0 2px #fff}
  body.fb-pinning,body.fb-pinning *{cursor:crosshair!important}
  @media (max-width:1100px){#fb{bottom:84px}}`;
  document.head.append(css);
  const hide = document.createElement("style"); hide.id = "fb-hide"; document.head.append(hide);
  const box = document.createElement("div"); box.id = "fb"; box.setAttribute("aria-label", "Feedback");
  document.body.append(box);

  function btn(label, pressed, onclick, cls) {
    const b = document.createElement("button"); b.textContent = label; b.className = cls || "";
    b.setAttribute("aria-pressed", pressed); b.onclick = e => { e.stopPropagation(); onclick(); }; return b;
  }
  function set(i, f) { const k = String(i + 1); st[k] = { name: D2[i].short, ...st[k] }; f(st[k]); st[k].t = new Date().toISOString(); save(st); applyHide(); render(); }
  const deleted = i => !!(st[String(i + 1)] || {}).deleted;
  function applyHide() { // hide each deleted design's nav entry and grid card (the page tags them data-design="<n>")
    const dead = Object.keys(st).filter(k => st[k].deleted).map(Number);
    hide.textContent = (showDeleted || !dead.length) ? "" : dead.map(n => `[data-design="${n}"]{display:none!important}`).join("");
  }
  function skipDeleted(i) { // never land the active view on a hidden design; roll to the next one, or the All grid if none remain
    if (i < 0 || showDeleted || !deleted(i)) return i;
    for (let d = 1; d <= D2.length; d++) { const j = (i + d) % D2.length; if (!deleted(j)) return j; }
    return -1;
  }
  function stars(i, val) {
    const w = document.createElement("span"); w.className = "stars";
    for (let s = 1; s <= 5; s++) {
      const b = document.createElement("button"); b.className = "star"; b.textContent = s <= val ? "★" : "☆";
      b.title = s + "/5 close"; b.setAttribute("aria-pressed", s <= val);
      b.onclick = e => { e.stopPropagation(); set(i, x => x.stars = x.stars === s ? 0 : s); };
      w.append(b);
    }
    return w;
  }
  function render() {
    box.innerHTML = "";
    const i = curNow();
    if (i >= 0) {
      const d = st[String(i + 1)] || {}, tags = new Set(d.tags || []);
      const r = document.createElement("div"); r.className = "row";
      r.append(Object.assign(document.createElement("span"), { className: "lbl", textContent: `Design ${i + 1}` }));
      r.append(stars(i, d.stars || 0));
      if (D2.length > 1) r.append(btn("Closest", !!d.closest, () => {
        Object.values(st).forEach(x => { x.closest = false; });
        set(i, x => { x.closest = !d.closest; if (x.closest) x.deleted = false; });
      }));
      r.append(btn(d.deleted ? "Undo" : "Delete", d.deleted, () => { set(i, x => { x.deleted = !x.deleted; if (x.deleted) x.closest = false; }); if (deleted(i) && !showDeleted) window.show(i); }, "drop"));
      const t = document.createElement("div"); t.className = "row tags";
      TAGS.forEach(tag => t.append(btn(tag, tags.has(tag), () => set(i, x => {
        const s = new Set(x.tags || []); s.has(tag) ? s.delete(tag) : s.add(tag); x.tags = [...s];
      }))));
      r.append(btn(`Issues${tags.size ? " (" + tags.size + ")" : ""} ${tagsOpen ? "▾" : "▴"}`, tagsOpen, () => { tagsOpen = !tagsOpen; render(); }));
      if (tagsOpen) box.append(t);
      box.append(r);
    }
    const nDead = Object.values(st).filter(x => x.deleted).length;
    const n = Object.values(st).filter(x => x.stars || x.deleted || x.closest || (x.tags || []).length).length + pins.length;
    const e = document.createElement("div"); e.className = "row";
    e.append(btn(pinMode ? "Pin: click the chart" : "Pin", pinMode, () => { pinMode = !pinMode; document.body.classList.toggle("fb-pinning", pinMode); render(); }));
    if (pins.length) e.append(btn(`Unpin last (${pins.length})`, false, () => { pins.pop(); save(); render(); }));
    if (assumptions.length) e.append(btn(`Assumptions (${assumptions.length})`, assumeOpen, () => { assumeOpen = !assumeOpen; render(); }));
    if (nDead) e.append(btn(showDeleted ? `Hide deleted (${nDead})` : `Show deleted (${nDead})`, showDeleted, () => { showDeleted = !showDeleted; applyHide(); render(); }));
    if (n) e.append(btn(downloaded && !dirty ? `Downloaded ✓ ${FILE}` : `Download ${FILE}`, false, download));
    e.append(btn(copied ? "Copied ✓" : "Copy", false, copyRows));
    if (i < 0) box.append(e); else box.lastChild.append(...e.childNodes);
    if (assumeOpen && assumptions.length) {
      const pn = document.createElement("div"); pn.className = "panel";
      pn.innerHTML = "<b>This page rests on these calls. Tell me which is wrong.</b><ul></ul>";
      assumptions.forEach(a => pn.querySelector("ul").append(Object.assign(document.createElement("li"), { textContent: a })));
      box.prepend(pn);
    }
    document.querySelectorAll(".fb-pin").forEach(m => m.remove());
    pins.forEach((p, k) => { // a pin shows only on the design it was dropped on
      if (p.design !== curNow()) return;
      const m = document.createElement("div"); m.className = "fb-pin"; m.textContent = k + 1;
      m.style.left = p.x - 10 + "px"; m.style.top = p.y - 10 + "px"; document.body.append(m);
    });
  }
  const cell = (t, n = 120) => { t = String(t).replace(/\|/g, "/").replace(/\s+/g, " "); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
  function compact(d) { // a datum as "key=value, …": whole primitive fields only, so the row never ends mid-value
    if (d === undefined) return "";
    if (d === null || typeof d !== "object") return String(d);
    return Object.keys(d).map(k => {
      const v = d[k];
      return v instanceof Date ? `${k}=${v.toISOString().slice(0, 10)}`
        : typeof v === "number" ? `${k}=${+v.toPrecision(4)}`
        : (typeof v === "string" || typeof v === "boolean") ? `${k}=${v}` : null;
    }).filter(Boolean).join(", ");
  }
  function describe(t) { // the element under the click: nearest ancestor with a D3 datum, else the target itself
    let el = t, datum;
    for (let n = t; n && n !== document.body; n = n.parentNode) if (n.__data__ !== undefined) { datum = n.__data__; el = n; break; }
    const label = (el.getAttribute && el.getAttribute("aria-label")) || el.querySelector?.("title")?.textContent || (el.textContent || "").trim();
    return { el: cell(el.tagName.toLowerCase() + (label ? ` "${label.slice(0, 40)}"` : "")), data: cell(compact(datum), 260) };
  }
  addEventListener("click", e => { // capture phase: in pin mode a click records a pin instead of reaching the chart
    if (!pinMode || e.target.closest("#fb")) return;
    e.preventDefault(); e.stopPropagation();
    pins.push({ design: curNow(), ...describe(e.target), x: e.pageX, y: e.pageY });
    save(); render();
  }, true);
  function copyRows() {
    const text = `Feedback for ${WHO}:\n${table()}`;
    const done = () => { dirty = false; copied = true; render(); setTimeout(() => { copied = false; render(); }, 1500); };
    const fallback = () => { // no async clipboard on file:// in some browsers: select a textarea and execCommand
      const t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch {} t.remove();
      if (ok) done(); else prompt("Copy this feedback:", text);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  const orig = window.show || function () {};
  window.show = function (i) { orig(skipDeleted(i)); applyHide(); render(); };
  applyHide();
  if (curNow() >= 0 && deleted(curNow()) && !showDeleted) window.show(curNow()); else render();
})();
