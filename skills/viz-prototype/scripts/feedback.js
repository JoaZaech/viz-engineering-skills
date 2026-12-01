// Feedback pill for viz-prototype pages; build.py inlines this file into every prototype index.html. Needs the page globals D, cur and show(i).
// No server: feedback lives in localStorage. "Save to docs" (Chromium; File System Access API) links the project's docs/ folder once,
// after which every click rewrites docs/feedback-<folder>.md, which viz-iterate reads. "Copy" puts the table on the clipboard as the fallback. Works from file://.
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
  const RATINGS = [["closest", "★ Closest"], ["keep", "Keep"], ["drop", "Drop"]];
  const TAGS = ["Wrong chart type", "Hard to read", "Too busy", "Headline off", "Colours", "Missing context"];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} write(); };
  const idb = (mode, f) => new Promise(res => { // the linked folder handle survives reloads in IndexedDB
    const r = indexedDB.open("viz-feedback", 1); r.onupgradeneeded = () => r.result.createObjectStore("h");
    r.onsuccess = () => { const q = f(r.result.transaction("h", mode).objectStore("h")); q.onsuccess = () => res(q.result); q.onerror = () => res(); };
    r.onerror = () => res();
  });
  let docs, failed = false;
  if (window.showDirectoryPicker) idb("readonly", s => s.get("docs")).then(h => { docs = h; render(); });
  function table() {
    const rows = Object.keys(st).sort((a, b) => a - b).filter(k => st[k].rating || (st[k].tags || []).length)
      .map(k => `| ${k} ${st[k].name} | ${st[k].rating || ""} | ${(st[k].tags || []).join(", ")} |`);
    return `| Design | Rating | Tags |\n|---|---|---|\n${rows.join("\n")}`;
  }
  async function write() {
    if (!docs) return;
    try {
      const o = { mode: "readwrite" }; // after a reload the permission must be re-granted, which the rating click allows
      if (await docs.queryPermission(o) !== "granted" && await docs.requestPermission(o) !== "granted") throw 0;
      const w = await (await docs.getFileHandle(`feedback-${dir}.md`, { create: true })).createWritable();
      await w.write(`# Feedback: ${dir}\n\n${document.querySelector("h1")?.textContent || ""}\n\nWritten by the feedback pill, updated ${new Date().toISOString()}. Current ratings and issue tags per design; the agent copies them into section 7 of decisions.md with the round number.\n\n${table()}\n`);
      await w.close(); failed = false;
    } catch { failed = true; }
    render();
  }
  async function link() {
    try { docs = await showDirectoryPicker({ id: "viz-docs", mode: "readwrite" }); idb("readwrite", s => s.put(docs, "docs")); write(); } catch {}
  }
  let copied = false;
  let st = load(), tagsOpen = false;
  for (const k in st) if (st[k].name && st[k].name !== D[+k - 1]?.short) delete st[k]; // designs were removed or renumbered: drop stale ratings

  const css = document.createElement("style");
  css.textContent = `
  #fb{position:fixed;right:24px;bottom:24px;z-index:10;display:flex;flex-direction:column;align-items:flex-end;gap:6px;font:500 12px system-ui,sans-serif;font-family:inherit}
  #fb .row{display:flex;gap:4px;padding:5px;background:#fff;border:1px solid #e6e5e1;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.08)}
  #fb .tags{flex-wrap:wrap;justify-content:flex-end;max-width:360px;border-radius:14px}
  #fb button{font:inherit;border:0;background:transparent;color:#6b6b66;padding:6px 11px;border-radius:999px;cursor:pointer;white-space:nowrap}
  #fb button:hover{background:#f1f0ed;color:#1c1c1a}
  #fb button[aria-pressed=true]{background:#1c1c1a;color:#fff}
  #fb button.drop[aria-pressed=true]{background:#c4314b}
  #fb .lbl{align-self:center;color:#6b6b66;padding:0 6px}
  @media (max-width:1100px){#fb{bottom:84px}}`;
  document.head.append(css);
  const box = document.createElement("div"); box.id = "fb"; box.setAttribute("aria-label", "Feedback");
  document.body.append(box);

  function btn(label, pressed, onclick, cls) {
    const b = document.createElement("button"); b.textContent = label; b.className = cls || "";
    b.setAttribute("aria-pressed", pressed); b.onclick = e => { e.stopPropagation(); onclick(); }; return b;
  }
  function set(i, f) { const k = String(i + 1); st[k] = { name: D[i].short, ...st[k] }; f(st[k]); st[k].t = new Date().toISOString(); save(st); render(); }
  function render() {
    box.innerHTML = "";
    const i = cur;
    if (i >= 0) {
      const d = st[String(i + 1)] || {}, tags = new Set(d.tags || []);
      const r = document.createElement("div"); r.className = "row";
      r.append(Object.assign(document.createElement("span"), { className: "lbl", textContent: `Design ${i + 1}` }));
      RATINGS.forEach(([v, l]) => r.append(btn(l, d.rating === v, () => {
        const next = d.rating === v ? undefined : v;
        if (next === "closest") for (const k in st) if (st[k].rating === "closest") st[k].rating = undefined; // only one closest
        set(i, x => x.rating = next);
      }, v)));
      const t = document.createElement("div"); t.className = "row tags";
      TAGS.forEach(tag => t.append(btn(tag, tags.has(tag), () => set(i, x => {
        const s = new Set(x.tags || []); s.has(tag) ? s.delete(tag) : s.add(tag); x.tags = [...s];
      }))));
      r.append(btn(`Issues${tags.size ? " (" + tags.size + ")" : ""} ${tagsOpen ? "▾" : "▴"}`, tagsOpen, () => { tagsOpen = !tagsOpen; render(); }));
      if (tagsOpen) box.append(t);
      box.append(r);
    }
    const n = Object.values(st).filter(x => x.rating || (x.tags || []).length).length;
    const e = document.createElement("div"); e.className = "row";
    if (window.showDirectoryPicker) e.append(btn(failed ? "Docs ⚠ retry" : docs ? `Docs ✓ (${n})` : "Save to docs", false, docs && !failed ? write : link));
    e.append(btn(copied ? "Copied ✓" : "Copy", false, copyRows));
    if (i < 0) box.append(e); else box.lastChild.append(...e.childNodes);
  }
  function copyRows() {
    const text = `Feedback for ${dir}:\n${table()}`;
    navigator.clipboard.writeText(text).then(() => { copied = true; render(); setTimeout(() => { copied = false; render(); }, 1500); },
      () => prompt("Copy this feedback:", text));
  }
  const orig = window.show;
  window.show = function (i) { orig(i); render(); };
  render();
})();
