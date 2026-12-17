// Feedback pill for viz-prototype pages; build.py inlines this file into every prototype index.html. Needs the page globals D, cur and show(i).
// Each design gets a 1–5 star closeness rating (how close it is to what the user imagined) and issue tags. Delete hides a design from the page —
// its nav entry and All-grid card (both carry data-design="<n>", 1-based) and the active view — while keeping it in the record; "Show deleted" brings them back.
// No server: feedback lives in localStorage. "Save feedback" (Chromium; File System Access API) links the project's prototypes/ folder once,
// after which every click rewrites prototypes/<folder>/feedback.md, which viz-iterate reads. "Copy" puts the table on the clipboard as the fallback. Works from file://.
(() => {
  // ?thumb = thumbnail mode for compare.html: chart only, no header, captions, nav or feedback
  if (new URLSearchParams(location.search).has("thumb")) {
    const st = document.createElement("style");
    st.textContent = "header,nav,.cap,.sub,#fb{display:none!important}main{padding:12px 20px!important}";
    document.head.append(st);
    return;
  }
  const dir = decodeURIComponent(location.pathname.split("/").slice(-2, -1)[0] || "prototype");
  const KEY = "viz-feedback:" + dir;
  const TAGS = ["Wrong chart type", "Hard to read", "Too busy", "Headline off", "Colours", "Missing context"];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} write(); };
  const idb = (mode, f) => new Promise(res => { // the linked folder handle survives reloads in IndexedDB
    const r = indexedDB.open("viz-feedback", 1); r.onupgradeneeded = () => r.result.createObjectStore("h");
    r.onsuccess = () => { const q = f(r.result.transaction("h", mode).objectStore("h")); q.onsuccess = () => res(q.result); q.onerror = () => res(); };
    r.onerror = () => res();
  });
  let root, failed = false; // the picked prototypes/ folder; feedback is written to <dir>/feedback.md inside it
  if (window.showDirectoryPicker) idb("readonly", s => s.get("root")).then(h => { root = h; render(); });
  function table() {
    const rows = Object.keys(st).sort((a, b) => a - b).filter(k => st[k].stars || st[k].deleted || (st[k].tags || []).length)
      .map(k => `| ${k} ${st[k].name} | ${st[k].stars ? st[k].stars + "/5" : ""} | ${st[k].deleted ? "deleted" : ""} | ${(st[k].tags || []).join(", ")} |`);
    return `| Design | Closeness | Status | Issues |\n|---|---|---|---|\n${rows.join("\n")}`;
  }
  async function write() {
    if (!root) return;
    try {
      const o = { mode: "readwrite" }; // after a reload the permission must be re-granted, which the rating click allows
      if (await root.queryPermission(o) !== "granted" && await root.requestPermission(o) !== "granted") throw 0;
      let d = root; try { d = await root.getDirectoryHandle(dir); } catch {} // picked prototypes/ → write <dir>/feedback.md; picked the folder itself → write feedback.md in it
      const w = await (await d.getFileHandle("feedback.md", { create: true })).createWritable();
      await w.write(`# Feedback: ${dir}\n\n${document.querySelector("h1")?.textContent || ""}\n\nWritten by the feedback pill, updated ${new Date().toISOString()}. Closeness is the user's 1–5 star rating of how close each design is to what they want; a "deleted" status means the user hid it as a wrong direction. The agent copies these into section 7 of decisions.md with the round number.\n\n${table()}\n`);
      await w.close(); failed = false;
    } catch { failed = true; }
    render();
  }
  async function link() {
    try { root = await showDirectoryPicker({ id: "viz-prototypes", mode: "readwrite" }); idb("readwrite", s => s.put(root, "root")); write(); } catch {}
  }
  let copied = false, showDeleted = false, tagsOpen = false;
  // A multi-design index.html defines the globals D (the design list) and cur (the active index); a single-design
  // interactive.html or link.html doesn't, so fall back to one design and index 0. typeof reads the lexical global without redeclaring it.
  const D2 = (typeof D !== "undefined" && Array.isArray(D)) ? D
    : [{ short: (document.querySelector("header")?.textContent || document.title || "Design").trim() }];
  const curNow = () => (typeof cur !== "undefined" ? cur : 0);
  let st = load();
  for (const k in st) if (st[k].name && st[k].name !== D2[+k - 1]?.short) delete st[k]; // designs were removed or renumbered: drop stale ratings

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
      r.append(btn(d.deleted ? "Undo" : "Delete", d.deleted, () => { set(i, x => x.deleted = !x.deleted); if (deleted(i) && !showDeleted) window.show(i); }, "drop"));
      const t = document.createElement("div"); t.className = "row tags";
      TAGS.forEach(tag => t.append(btn(tag, tags.has(tag), () => set(i, x => {
        const s = new Set(x.tags || []); s.has(tag) ? s.delete(tag) : s.add(tag); x.tags = [...s];
      }))));
      r.append(btn(`Issues${tags.size ? " (" + tags.size + ")" : ""} ${tagsOpen ? "▾" : "▴"}`, tagsOpen, () => { tagsOpen = !tagsOpen; render(); }));
      if (tagsOpen) box.append(t);
      box.append(r);
    }
    const nDead = Object.values(st).filter(x => x.deleted).length;
    const n = Object.values(st).filter(x => x.stars || x.deleted || (x.tags || []).length).length;
    const e = document.createElement("div"); e.className = "row";
    if (nDead) e.append(btn(showDeleted ? `Hide deleted (${nDead})` : `Show deleted (${nDead})`, showDeleted, () => { showDeleted = !showDeleted; applyHide(); render(); }));
    if (window.showDirectoryPicker) e.append(btn(failed ? "Feedback ⚠ retry" : root ? `Feedback ✓ (${n})` : "Save feedback", false, root && !failed ? write : link));
    e.append(btn(copied ? "Copied ✓" : "Copy", false, copyRows));
    if (i < 0) box.append(e); else box.lastChild.append(...e.childNodes);
  }
  function copyRows() {
    const text = `Feedback for ${dir}:\n${table()}`;
    navigator.clipboard.writeText(text).then(() => { copied = true; render(); setTimeout(() => { copied = false; render(); }, 1500); },
      () => prompt("Copy this feedback:", text));
  }
  const orig = window.show || function () {};
  window.show = function (i) { orig(skipDeleted(i)); applyHide(); render(); };
  applyHide();
  if (curNow() >= 0 && deleted(curNow()) && !showDeleted) window.show(curNow()); else render();
})();
