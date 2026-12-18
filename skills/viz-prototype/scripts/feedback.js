// Feedback pill for viz-prototype pages; build.py inlines this file into every prototype index.html (and link.html).
// Each question has ONE prototype, so the pill rates that one page: a 1–5 star closeness rating (how close the prototype is to
// what the user imagined) and issue tags. Pin mode: click any mark, label or region and the pill records the element and its data
// value, so the user says "this one" without describing it; the words about it go in the chat. The page's assumptions (build.py
// inlines them as JSON, id viz-assumptions) open in a panel beside the chart. No server and no browser storage: the rating lives in
// memory for as long as the page is open. "Download" saves it as a file named after the page (feedback.md for index.html,
// feedback-<page>.md for link.html, ...) that the user drops into prototypes/<folder>/ (link.html's feedback-link.md into
// prototypes/); "Copy" puts the same table on the clipboard to paste into the chat. Closing the page with a rating that is neither
// downloaded nor copied asks for confirmation. Works from file://.
(() => {
  // ?thumb = thumbnail mode for compare.html: chart only, no header, captions or feedback
  if (new URLSearchParams(location.search).has("thumb")) {
    const st = document.createElement("style");
    st.textContent = "header,nav,.cap,.sub,#fb{display:none!important}main{padding:12px 20px!important}";
    document.head.append(st);
    return;
  }
  // One file per page. index.html (or a folder URL with no file name) -> feedback.md; any other page (link.html, ...) ->
  // feedback-<name>.md, so one page's download never overwrites another's. link.html lives in prototypes/, so its file is prototypes/feedback-link.md.
  const dir = decodeURIComponent(location.pathname.split("/").slice(-2, -1)[0] || "prototype");
  const base = decodeURIComponent(location.pathname.split("/").pop() || "");
  const main = base === "" || base.toLowerCase() === "index.html";
  const FILE = main ? "feedback.md" : "feedback-" + base.replace(/\.[^.]*$/, "") + ".md";
  const WHO = dir + (main ? "" : "/" + base);
  const TAGS = ["Wrong chart type", "Hard to read", "Too busy", "Headline off", "Colours", "Missing context", "Missing an idiom"];
  let dirty = false; // rating changed since the last Download or Copy
  const save = () => { dirty = true; };
  const fb = { stars: 0, tags: [] };
  const pins = []; // {el, data, x, y}: elements the user pointed at
  function table() {
    const issues = fb.tags.join(", ");
    const pinRows = pins.map((p, n) => `| ${n + 1} | ${p.el} | ${p.data} |`);
    return `| Closeness | Issues |\n|---|---|\n| ${fb.stars ? fb.stars + "/5" : ""} | ${issues} |`
      + (pinRows.length ? `\n\nPins (the user pointed at these):\n\n| Pin | Element | Data |\n|---|---|---|\n${pinRows.join("\n")}` : "");
  }
  function fileText() {
    return `# Feedback: ${WHO}\n\n${document.querySelector("h1")?.textContent || ""}\n\nWritten by the feedback pill, updated ${new Date().toISOString()}. Closeness is the user's 1–5 star rating of how close this prototype is to what they want. Pins name the element the user pointed at, with its data value. The agent copies these into section 7 of decisions.md with the round number.\n\n${table()}\n`;
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([fileText()], { type: "text/markdown" }));
    a.download = FILE; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    dirty = false; downloaded = true; render();
  }
  addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  let downloaded = false, copied = false, tagsOpen = false, pinMode = false, assumeOpen = false;
  let assumptions = []; try { assumptions = JSON.parse(document.getElementById("viz-assumptions")?.textContent || "[]"); } catch {}

  const css = document.createElement("style");
  css.textContent = `
  #fb{position:fixed;right:24px;bottom:24px;z-index:10;display:flex;flex-direction:column;align-items:flex-end;gap:6px;font:500 12px system-ui,sans-serif;font-family:inherit}
  #fb .row{display:flex;gap:4px;padding:5px;background:#fff;border:1px solid #e6e5e1;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.08);flex-wrap:wrap;justify-content:flex-end;max-width:min(720px,92vw);border-radius:18px}
  #fb .tags{max-width:360px;border-radius:14px}
  #fb button{font:inherit;border:0;background:transparent;color:#6b6b66;padding:6px 11px;border-radius:999px;cursor:pointer;white-space:nowrap}
  #fb button:hover{background:#f1f0ed;color:#1c1c1a}
  #fb button[aria-pressed=true]{background:#1c1c1a;color:#fff}
  #fb .stars{display:flex;align-items:center}
  #fb .star{padding:4px 1px;font-size:16px;line-height:1;color:#d8a93a}
  #fb .star:hover,#fb .star[aria-pressed=true]{background:transparent;color:#d8a93a}
  #fb .lbl{align-self:center;color:#6b6b66;padding:0 6px}
  #fb .panel{max-width:min(420px,92vw);max-height:46vh;overflow:auto;padding:10px 14px;background:#fff;border:1px solid #e6e5e1;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.08);font-weight:400;color:#1c1c1a}
  #fb .panel b{display:block;margin-bottom:4px}#fb .panel ul{margin:0;padding-left:16px}#fb .panel li{margin:3px 0}
  .fb-pin{position:absolute;z-index:9;width:20px;height:20px;border-radius:50%;background:#c4314b;color:#fff;font:600 12px/20px system-ui,sans-serif;text-align:center;pointer-events:none;box-shadow:0 0 0 2px #fff}
  body.fb-pinning,body.fb-pinning *{cursor:crosshair!important}
  @media (max-width:1100px){#fb{bottom:84px}}`;
  document.head.append(css);
  const box = document.createElement("div"); box.id = "fb"; box.setAttribute("aria-label", "Feedback");
  document.body.append(box);

  function btn(label, pressed, onclick, cls) {
    const b = document.createElement("button"); b.textContent = label; b.className = cls || "";
    b.setAttribute("aria-pressed", pressed); b.onclick = e => { e.stopPropagation(); onclick(); }; return b;
  }
  function stars() {
    const w = document.createElement("span"); w.className = "stars";
    for (let s = 1; s <= 5; s++) {
      const b = document.createElement("button"); b.className = "star"; b.textContent = s <= fb.stars ? "★" : "☆";
      b.title = s + "/5 close"; b.setAttribute("aria-pressed", s <= fb.stars);
      b.onclick = e => { e.stopPropagation(); fb.stars = fb.stars === s ? 0 : s; save(); render(); };
      w.append(b);
    }
    return w;
  }
  function render() {
    box.innerHTML = "";
    const tags = new Set(fb.tags);
    const r = document.createElement("div"); r.className = "row";
    r.append(Object.assign(document.createElement("span"), { className: "lbl", textContent: "Close to what you wanted?" }));
    r.append(stars());
    const t = document.createElement("div"); t.className = "row tags";
    TAGS.forEach(tag => t.append(btn(tag, tags.has(tag), () => {
      tags.has(tag) ? tags.delete(tag) : tags.add(tag); fb.tags = [...tags]; save(); render();
    })));
    r.append(btn(`Issues${tags.size ? " (" + tags.size + ")" : ""} ${tagsOpen ? "▾" : "▴"}`, tagsOpen, () => { tagsOpen = !tagsOpen; render(); }));
    if (tagsOpen) box.append(t);
    box.append(r);
    const n = (fb.stars || fb.tags.length ? 1 : 0) + pins.length;
    r.append(btn(pinMode ? "Pin: click the chart" : "Pin", pinMode, () => { pinMode = !pinMode; document.body.classList.toggle("fb-pinning", pinMode); render(); }));
    if (pins.length) r.append(btn(`Unpin last (${pins.length})`, false, () => { pins.pop(); save(); render(); }));
    if (assumptions.length) r.append(btn(`Assumptions (${assumptions.length})`, assumeOpen, () => { assumeOpen = !assumeOpen; render(); }));
    if (n) r.append(btn(downloaded && !dirty ? `Downloaded ✓ ${FILE}` : `Download ${FILE}`, false, download));
    r.append(btn(copied ? "Copied ✓" : "Copy", false, copyRows));
    if (assumeOpen && assumptions.length) {
      const pn = document.createElement("div"); pn.className = "panel";
      pn.innerHTML = "<b>This page rests on these calls. Tell me which is wrong.</b><ul></ul>";
      assumptions.forEach(a => pn.querySelector("ul").append(Object.assign(document.createElement("li"), { textContent: a })));
      box.prepend(pn);
    }
    document.querySelectorAll(".fb-pin").forEach(m => m.remove());
    pins.forEach((p, k) => {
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
    pins.push({ ...describe(e.target), x: e.pageX, y: e.pageY });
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
  render();
})();
