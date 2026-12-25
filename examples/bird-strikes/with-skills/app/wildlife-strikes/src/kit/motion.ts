// Marks travel to their new place instead of jumping. Works on whatever a question draws: positions are read before
// and after `draw`, and every node that survived moves from the old one to the new one.
const GEOMETRY = ["x", "y", "width", "height", "cx", "cy", "r", "x1", "x2", "y1", "y2", "d", "points", "transform"];
const MS = 350;
const NUMBER = /-?\d*\.?\d+(?:e[-+]?\d+)?/g;
type Places = Map<Element, Map<string, string>>;

let frame = 0;

export function places(root: Element): Places {
  cancelAnimationFrame(frame);
  const all: Places = new Map();
  root.querySelectorAll("svg *").forEach((el) => {
    const own = new Map<string, string>();
    for (const a of GEOMETRY) { const v = el.getAttribute(a); if (v !== null) own.set(a, v); }
    all.set(el, own);
  });
  return all;
}

export function travel(root: Element, before: Places) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const moves: { el: Element; name: string; to: string; from: number[]; by: number[] }[] = [];
  for (const [el, now] of places(root)) for (const [name, to] of now) {
    const old = before.get(el)?.get(name);
    if (old === undefined || old === to) continue;
    const from = (old.match(NUMBER) ?? []).map(Number), end = (to.match(NUMBER) ?? []).map(Number);
    if (from.length === end.length && end.length) moves.push({ el, name, to, from, by: end.map((v, i) => v - from[i]) });
  }
  if (!moves.length) return;
  const start = performance.now();
  const step = (t: number) => {
    const k = Math.min(1, Math.max(0, (t - start) / MS)), left = (1 - k) ** 3;
    for (const { el, name, to, from, by } of moves) {
      let i = 0;
      el.setAttribute(name, k === 1 ? to : to.replace(NUMBER, () => { const v = from[i] + by[i] * (1 - left); i++; return String(Math.round(v * 100) / 100); }));
    }
    if (k < 1) frame = requestAnimationFrame(step);
  };
  step(start);
}
