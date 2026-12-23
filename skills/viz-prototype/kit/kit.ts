// What every prototype shares: the parts (title, controls, KPIs, legend, tooltip, note), how they react, and the axes.
// Which parts a page has and how it is laid out is the question's own decision. Usage: README.md.
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "./kit.css";
import { drawAxis, type AxisSpec, type Scale, type Svg } from "./axis";
export { plot, svgIn } from "./axis";
export { points } from "./points";
import { places, travel } from "./motion";
import { LABELS, MAX_KPIS, checked, placed, toggled, widgetFor, chosen, type Control, type ControlId, type Domain, type Layout } from "./rules";

export interface State { period: string; interval: string; show: string; limit: number; selected: string | null; picked: ReadonlySet<string>; hidden: ReadonlySet<string> }
/** Text that may depend on the state, such as a panel title that names the selected year. */
export type Text = string | ((s: State) => string);
/** Every entry switches its series on and off; `state.hidden` holds the ids that are off. */
export interface LegendItem { id: string; label: string; color: string; shape?: "box" | "line" | "dash" | "dot" }
export interface Kpi { id: string; label: Text; value: Text; unit?: string; series?: string[] } // series: legend ids it needs; reads – when one is off
export interface Panel { id: string; title?: Text; unit?: Text }
export interface PanelBox { el: HTMLElement; width: number; height: number }
export interface PageSpec {
  title: Text;                 // noun phrase: what is measured
  unit?: Text;                 // the unit of the page's numbers; leave out when panels carry their own
  kpis?: Kpi[];                // only figures no labelled mark shows; one group, most important first
  layout?: Layout;             // the page below the title; parts it leaves out take their usual place
  controls?: Control[];
  legend?: LegendItem[];
  panels: Panel[];             // one per part of the question; with more than two, give a layout
  note?: Text;               // the source's name; no sentences
  selected?: string;           // the item selected at load, when the page starts on one
  selectionLabel?: (id: string, s: State) => string;
  picked?: string[];           // the items compared at load; ui.pick adds and removes them
  draw: (state: State, panels: Record<string, PanelBox>) => void; // runs on load, resize and every change of state
}

/** What page() returns; chart modules take it as a parameter. */
export interface Ui {
  tip: (text: string | string[][] | null, at?: { clientX: number; clientY: number }) => void;
  select: (id: string | null) => void;
  echo: (id: string | null) => void;
  /** The limit as a line in the chart it cuts: `side` is the axis its value is read on. Draw it last. */
  limit: (svg: Svg, on: { scale: Scale; side: "left" | "bottom"; cross: [number, number] }) => void;
  /** Adds an item to the comparison, or takes it out. */
  pick: (id: string) => void;
  set: (next: Partial<State>) => void;
  /** Draws a rescalable axis into the chart and returns its scale. Call it before drawing marks. */
  axis: (svg: Svg, spec: AxisSpec) => Scale;
}

const make = (tag: string, cls = "", text?: string) => {
  const n = document.createElement(tag);
  n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

export function page(spec: PageSpec): Ui {
  const controls = checked(spec.controls ?? []);
  const kpis = spec.kpis ?? [];
  if (kpis.length > MAX_KPIS) throw new Error(`kit: ${kpis.length} KPIs, at most ${MAX_KPIS}. Cut one.`);
  const axes = new Map<SVGGElement, string>(); // the axes of this draw, and the scale each shows // drawn in this round
  const ranges = new Map<string, { domain: Domain; zero: boolean }>(); // axes the reader has rescaled
  if (new Set(spec.legend?.map((l) => l.id)).size !== (spec.legend?.length ?? 0)) throw new Error("kit: two legend entries share an id");
  const start: State = { period: "", interval: "", show: "", limit: 0, selected: spec.selected ?? null, picked: new Set(spec.picked), hidden: new Set() };
  for (const c of controls) Object.assign(start, { [c.id]: c.initial });
  let state = { ...start };
  if (new URLSearchParams(location.search).has("thumb")) document.documentElement.classList.add("k-thumb");

  const sync: (() => void)[] = [];
  const live = (el: HTMLElement, t: Text) => {
    if (typeof t === "string") el.textContent = t;
    else sync.push(() => { el.textContent = t(state); });
    return el;
  };
  const root = make("main", "k-page");
  const bar = make("header", "k-bar");
  const title = make("div", "k-title");
  title.append(live(make("h1"), spec.title));
  if (spec.unit) title.append(live(make("span", "k-unit"), spec.unit));
  const tools = make("div", "k-tools");
  const chip = make("button", "k-chip") as HTMLButtonElement;
  const reset = make("button", "k-reset", "Reset") as HTMLButtonElement;
  tools.append(chip, reset, ...controls.filter((c) => !(c.id === "limit" && c.onPlot)).map(widget));
  bar.append(title, tools);
  root.append(bar);

  const parts: Record<string, HTMLElement> = {}; // placed by the layout, or in their usual place
  const band = make("div", "k-kpis");
  for (const k of kpis) {
    const box = make("div", "k-kpi");
    const figure = make("div", "k-figure");
    const off = (s: State) => (k.series ?? []).some((id) => s.hidden.has(id));
    const text = (t: Text, none: string): Text => (s) => (off(s) ? none : typeof t === "string" ? t : t(s));
    figure.append(live(make("strong"), text(k.value, "–")));
    if (k.unit) figure.append(make("span", "k-unit", k.unit));
    box.append(live(make("div", "k-label"), k.label), figure);
    band.append(box);
  }
  if (kpis.length) parts.kpis = band;

  if (spec.legend?.length) {
    const legend = make("div", "k-legend");
    for (const l of spec.legend) {
      const item = make("button", "k-item", l.label) as HTMLButtonElement;
      item.addEventListener("click", () => set({ hidden: toggled(state.hidden, l.id, spec.legend!.map((o) => o.id)) }));
      sync.push(() => item.setAttribute("aria-pressed", String(!state.hidden.has(l.id))));
      const box = make("i", "k-check");
      box.style.color = l.color;
      item.prepend(box);
      if (l.shape && l.shape !== "box") {
        const key = make("i", `k-key ${l.shape}`);
        key.style.color = l.color;
        box.after(key);
      }
      legend.append(item);
    }
    parts.legend = legend;
  }

  const stage = make("div", "k-stage");
  const bodies = spec.panels.map((p) => {
    const panel = make("section", "k-panel");
    panel.style.gridArea = p.id;
    stage.append(panel);
    if (p.title) {
      const h = make("h2");
      h.append(live(make("span"), p.title));
      if (p.unit) h.append(live(make("span", "k-unit"), p.unit));
      panel.append(h);
    }
    const body = make("div", "k-body");
    body.dataset.panel = p.id;
    panel.append(body);
    return { id: p.id, body };
  });
  if (spec.note) parts.note = live(make("footer", "k-note"), spec.note);
  const ids = spec.panels.map((p) => p.id);
  const layout = placed(spec.layout ?? { areas: [ids.join(" ")], columns: ids.map(() => "minmax(0, 1fr)").join(" "), rows: "minmax(0, 1fr)" }, ids, Object.keys(parts));
  const inside = new Set(layout.areas.join(" ").split(/\s+/));
  for (const [id, el] of Object.entries(parts)) if (inside.has(id)) { el.style.gridArea = id; stage.append(el); }
  // Document order follows the layout, for the narrow screen and for the keyboard.
  const placedAt = [...inside];
  stage.append(...(Array.from(stage.children) as HTMLElement[]).sort((a, b) => placedAt.indexOf(a.style.gridArea.split(" ")[0]) - placedAt.indexOf(b.style.gridArea.split(" ")[0])));
  const usual = (id: string) => (parts[id] && !inside.has(id) ? [parts[id]] : []);
  root.append(...usual("kpis"), ...usual("legend"), stage, ...usual("note"));
  stage.style.setProperty("--areas", layout.areas.map((a) => `"${a}"`).join(" "));
  stage.style.setProperty("--columns", layout.columns);
  stage.style.setProperty("--rows", layout.rows);
  const tipEl = make("div", "k-tip");
  tipEl.hidden = true;
  document.body.replaceChildren(root, tipEl);

  function widget(c: Control): HTMLElement {
    const kind = widgetFor(c);
    const box = make(kind === "segments" ? "fieldset" : "label", `k-control ${kind}`);
    box.append(make(kind === "segments" ? "legend" : "span", "k-name", LABELS[c.id]));
    if (c.id === "limit") {
      const input = make("input") as HTMLInputElement;
      const value = make("output", "k-value");
      Object.assign(input, { type: "range", min: c.min, max: c.max, step: c.step });
      input.addEventListener("input", () => set({ limit: Number(input.value) }));
      sync.push(() => { input.value = String(state.limit); value.textContent = c.format(state.limit); });
      box.append(input, value);
    } else if (kind === "select") {
      const input = make("select") as HTMLSelectElement;
      for (const o of c.options) input.append(new Option(o.label, o.value));
      input.addEventListener("change", () => change(c.id, input.value));
      sync.push(() => { input.value = state[c.id]; });
      box.append(input);
    } else {
      const options = make("div", "k-options");
      for (const o of c.options) {
        const label = make("label");
        const input = make("input") as HTMLInputElement;
        Object.assign(input, { type: "radio", name: `k-${c.id}`, value: o.value });
        input.addEventListener("change", () => change(c.id, o.value));
        sync.push(() => { input.checked = state[c.id] === o.value; });
        label.append(input, make("span", "", o.label));
        options.append(label);
      }
      box.append(options);
    }
    return box;
  }

  const change = (id: ControlId, value: string) => set({ [id]: value } as Partial<State>);

  function set(next: Partial<State>) {
    // Other data, other magnitudes: value axes go back to fitting it. A zoomed stretch of time stays.
    if (Object.keys(next).some((k) => k !== "selected" && k !== "picked")) for (const [id, r] of ranges) if (r.zero) ranges.delete(id);
    state = { ...state, ...next };
    if (state.selected && state.hidden.has(state.selected)) state.selected = start.selected; // a series that is off can't stay selected
    render(true);
  }

  function render(move = false) {
    tip(null);
    const before = places(stage); // also stops a journey that is still under way
    for (const f of sync) f();
    reset.classList.toggle("off", state.hidden.size === 0 && ranges.size === 0 && (Object.keys(start) as (keyof State)[]).every((k) => k === "hidden" || (k === "picked" ? state.picked.size === start.picked.size && [...state.picked].every((id) => start.picked.has(id)) : state[k] === start[k])));
    chip.hidden = state.selected === null || state.selected === start.selected;
    if (state.selected !== null) {
      const name = spec.selectionLabel?.(state.selected, state) ?? state.selected;
      chip.textContent = `${name} ×`;
      chip.setAttribute("aria-label", `Clear selection: ${name}`);
    }
    axes.clear();
    spec.draw(state, Object.fromEntries(bodies.map(({ id, body }) =>
      [id, { el: body, width: body.clientWidth, height: body.clientHeight }])));
    stage.querySelectorAll<SVGGElement>(".k-axis").forEach((g) => { if (!axes.has(g)) g.remove(); });
    // a rescaled chart carries its own way back, where the reader is looking
    for (const { body } of bodies) {
      const ids = [...axes].filter(([g, id]) => body.contains(g) && ranges.has(id)).map(([, id]) => id);
      let back = body.querySelector<HTMLButtonElement>(":scope > .k-unzoom");
      if (!ids.length) { back?.remove(); continue; }
      if (!back) { back = make("button", "k-unzoom", "Reset zoom") as HTMLButtonElement; body.append(back); }
      back.onclick = () => { for (const id of ids) ranges.delete(id); render(true); };
    }
    if (move) travel(stage, before);
  }

  /** One name or value, or rows of a small table with the heading row first. Pass null to hide. */
  function tip(text: string | string[][] | null, at?: { clientX: number; clientY: number }) {
    tipEl.hidden = text === null;
    if (text === null || !at) return;
    if (typeof text === "string") tipEl.textContent = text;
    else {
      const table = document.createElement("table");
      for (const cells of text) { const row = table.insertRow(); for (const c of cells) row.insertCell().textContent = c; }
      tipEl.replaceChildren(table);
    }
    const { width, height } = tipEl.getBoundingClientRect();
    tipEl.style.left = `${Math.max(4, Math.min(innerWidth - width - 4, at.clientX + 12))}px`;
    tipEl.style.top = `${at.clientY - height - 10 < 4 ? at.clientY + 16 : at.clientY - height - 10}px`;
  }

  /** Hover link: marks `data-item="id"` wherever the item is drawn, without redrawing. Pass null to clear. */
  const echo = (id: string | null) => stage.querySelectorAll<SVGElement>("[data-item]").forEach((el) => el.classList.toggle("echo", el.dataset.item === id));

  /** Click a mark to select it. A second click goes back to the item selected at load, or to none. */
  const select = (id: string | null) => set({ selected: id === state.selected ? start.selected : id });

  const pick = (id: string) => {
    set({ picked: chosen(state.picked, id) });
  };

  function limit(svg: Svg, { scale, side, cross: [c0, c1] }: { scale: Scale; side: "left" | "bottom"; cross: [number, number] }) {
    const c = controls.find((o) => o.id === "limit");
    if (!c || c.id !== "limit") return;
    const flat = side === "left", at = Number(scale(state.limit));
    const put = (v: number) => {
      const next = Math.max(c.min, Math.min(c.max, c.min + Math.round((v - c.min) / c.step) * c.step));
      if (next !== state.limit) set({ limit: next });
    };
    const g = svg.selectAll<SVGGElement, null>("g.k-limit").data([null]).join((enter) => {
      const g = enter.append("g").attr("class", "k-limit").attr("tabindex", 0).attr("role", "slider").attr("aria-label", LABELS.limit);
      g.append("line").attr("class", "hit");
      g.append("line").attr("class", "mark");
      g.append("text");
      return g;
    });
    if (g.node() !== svg.node()!.lastElementChild) g.raise(); // moving a focused node would drop the focus
    g.classed("flat", flat).attr("aria-valuemin", c.min).attr("aria-valuemax", c.max).attr("aria-valuenow", state.limit).attr("aria-valuetext", c.format(state.limit));
    g.selectAll("line").attr("x1", flat ? c0 : at).attr("x2", flat ? c1 : at).attr("y1", flat ? at : c0).attr("y2", flat ? at : c1);
    g.select("text").attr("x", flat ? c1 : at + 6).attr("y", flat ? at - 7 : c0 + 12).attr("text-anchor", flat ? "end" : "start").text(`${c.format(state.limit)} ${flat ? "↕" : "↔"}`);
    // marks under the line stay reachable: whatever isn't a drag goes on to them
    const beneath = (e: MouseEvent) => void document.elementsFromPoint(e.clientX, e.clientY)
      .find((el) => el.classList.contains("k-points"))?.dispatchEvent(new PointerEvent(e.type, e));
    let from = 0, dragged = false;
    g.on("pointermove pointerleave", beneath).on("click", (e: MouseEvent) => { if (!dragged) beneath(e); });
    g.on("pointerdown", (e: PointerEvent) => {
      e.preventDefault();
      from = flat ? e.clientY : e.clientX;
      dragged = false;
      const box = svg.node()!.getBoundingClientRect();
      const move = (m: PointerEvent) => {
        dragged ||= Math.abs((flat ? m.clientY : m.clientX) - from) > 3;
        if (dragged) put(Number(scale.invert(flat ? m.clientY - box.top : m.clientX - box.left)));
      };
      const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
    }).on("keydown", (e: KeyboardEvent) => {
      const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); put(state.limit + k * c.step); }
    });
  }

  chip.addEventListener("click", () => set({ selected: start.selected }));
  reset.addEventListener("click", () => { ranges.clear(); set({ ...start }); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && state.selected !== start.selected) set({ selected: start.selected }); });

  // Label widths depend on the font, so the first draw waits for it.
  Promise.all(["400 12px", "600 12px"].map((f) => document.fonts.load(`${f} "IBM Plex Sans"`))).catch(() => {}).then(() => {
    const seen = new ResizeObserver(() => render());
    for (const { body } of bodies) seen.observe(body);
  });

  const axis = (svg: Svg, a: AxisSpec) => drawAxis(svg, a, {
    get: (id) => ranges.get(id)?.domain,
    set: (id, domain, zero, follow) => {
      if (domain) ranges.set(id, { domain, zero });
      else ranges.delete(id);
      render(!follow);
    },
    tip,
    drawn: (g, id) => void axes.set(g, id),
  });

  return { tip, echo, select, pick, limit, set, axis };
}
