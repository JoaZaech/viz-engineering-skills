// What every prototype shares: the parts (title, controls, KPIs, legend, tooltip), how they react, and the axes.
// Which parts a page has and how it is laid out is the question's own decision. Usage: README.md.
// React and shadcn/ui draw everything around the charts; the charts are plain D3 in the panels, and no question imports React.
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "./kit.css";
import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Calendar, RotateCcw, Undo2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";
import { drawAxis, type AxisSpec, type Scale, type Svg } from "./axis";
export { plot, svgIn } from "./axis";
export { points } from "./points";
import { places, travel } from "./motion";
import { LABELS, MAX_KPIS, MAX_SERIES, checked, placed, toggled, widgetFor, chosen, type Control, type ControlId, type Domain, type Layout } from "./rules";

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
  selected?: string;           // the item selected at load, when the page starts on one
  selectionLabel?: (id: string, s: State) => string;
  picked?: string[];           // the items compared at load; ui.pick adds and removes them
  // A change of one of these puts other data on the page: it is shown at once, faded in, so that no frame has marks
  // half-way between two scales or two orders. Every other change lets the marks travel.
  replaces?: ("show" | "picked")[];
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
  /** Takes the page down again; only a host that mounted it needs this. */
  close: () => void;
}

/** An app that shows a prototype's charts inside its own frame: it gets the panels alone, drives them with `ui.set` and hears every change. */
// `only` draws one panel alone, with its legend (a pinned chart); `action` adds the app's button to a panel's header.
export interface Host { into: HTMLElement; onState?: (s: State) => void; only?: string; action?: (panel: string) => ReactNode }

const say = (t: Text, s: State) => (typeof t === "string" ? t : t(s));
const same = (a: ReadonlySet<string>, b: ReadonlySet<string>) => a.size === b.size && [...a].every((id) => b.has(id));

export function page(spec: PageSpec, host?: Host): Ui {
  const controls = checked(spec.controls ?? []);
  const kpis = spec.kpis ?? [];
  if (kpis.length > MAX_KPIS) throw new Error(`kit: ${kpis.length} KPIs, at most ${MAX_KPIS}. Cut one.`);
  if ((spec.legend?.length ?? 0) > MAX_SERIES) throw new Error(`kit: ${spec.legend!.length} legend entries, at most ${MAX_SERIES}. Group or cut.`);
  const axes = new Map<SVGGElement, string>(); // the axes of this draw, and the scale each shows // drawn in this round
  const ranges = new Map<string, { domain: Domain; zero: boolean }>(); // axes the reader has rescaled
  if (new Set(spec.legend?.map((l) => l.id)).size !== (spec.legend?.length ?? 0)) throw new Error("kit: two legend entries share an id");
  const start: State = { period: "", interval: "", show: "", limit: 0, selected: spec.selected ?? null, picked: new Set(spec.picked), hidden: new Set() };
  for (const c of controls) Object.assign(start, { [c.id]: c.initial });
  let state = { ...start };
  if (!host && new URLSearchParams(location.search).has("thumb")) document.documentElement.classList.add("k-thumb");

  const ids = spec.panels.map((p) => p.id);
  const has = [kpis.length && "kpis", spec.legend?.length && "legend"].filter(Boolean) as string[];
  const layout = placed(spec.layout ?? { areas: [ids.join(" ")], columns: ids.map(() => "minmax(0, 1fr)").join(" "), rows: "minmax(0, 1fr)" }, ids, has);
  // a host has its own title, controls and legend, so their cells stay empty
  const areas = host ? layout.areas.map((row) => row.trim().split(/\s+/).map((c) => (has.includes(c) ? "." : c)).join(" ")) : layout.areas;
  const inside = [...new Set(layout.areas.join(" ").split(/\s+/))].filter((n) => n !== ".");

  if (host?.only && !ids.includes(host.only)) throw new Error(`kit: no panel "${host.only}"`);
  const solo = host?.only ? [...(spec.legend?.length ? ["legend"] : []), host.only] : undefined;

  const bodies = new Map<string, HTMLElement>();
  let stage: HTMLElement;
  let ready = false, version = 0;
  let before: ReturnType<typeof places> | undefined;
  let swapped = false;
  let zoomedPanels: (ids: string[]) => void = () => {};

  function widget(c: Control) {
    if (c.id === "limit")
      return (
        <div key={c.id} className="k-control">
          <span className="k-name">{LABELS[c.id]}</span>
          <Slider className="w-36" min={c.min} max={c.max} step={c.step} value={[state.limit]} onValueChange={([v]) => set({ limit: v })}
            ref={(el: HTMLElement | null) => el?.querySelector('[role="slider"]')?.setAttribute("aria-label", LABELS[c.id])} />
          <output className="k-value">{c.format(state.limit)}</output>
        </div>
      );
    return (
      <div key={c.id} className="k-control">
        <span className="k-name" title={LABELS[c.id]}>{c.id === "period" ? <Calendar size={16} /> : LABELS[c.id]}</span>
        {widgetFor(c) === "select" ? (
          <Select value={state[c.id]} onValueChange={(v) => change(c.id, v)}>
            <SelectTrigger size="sm" aria-label={LABELS[c.id]} className="bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>{c.options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
        ) : (
          <ToggleGroup type="single" variant="outline" size="sm" aria-label={LABELS[c.id]} value={state[c.id]} onValueChange={(v) => v && change(c.id, v)}>
            {c.options.map((o) => <ToggleGroupItem key={o.value} value={o.value} className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">{o.label}</ToggleGroupItem>)}
          </ToggleGroup>
        )}
      </div>
    );
  }

  function Shell({ drawn }: { drawn: number }) {
    const [unzoom, setUnzoom] = useState<string[]>([]);
    zoomedPanels = (next) => setUnzoom((was) => (was.join() === next.join() ? was : next));
    useLayoutEffect(() => drawNow(), [drawn]); // the charts are drawn once the frame around them is in place
    useEffect(() => {
      // Label widths depend on the font, so the first draw waits for it.
      let seen: ResizeObserver | undefined, gone = false;
      Promise.all(["400 12px", "600 12px"].map((f) => document.fonts.load(`${f} "IBM Plex Sans"`))).catch(() => {}).then(() => {
        if (gone) return;
        ready = true;
        seen = new ResizeObserver(() => drawNow());
        for (const body of bodies.values()) seen.observe(body);
      });
      return () => { gone = true; seen?.disconnect(); };
    }, []);

    const resting = state.hidden.size === 0 && ranges.size === 0 && same(state.picked, start.picked)
      && (["period", "interval", "show", "limit", "selected"] as const).every((k) => state[k] === start[k]);
    const chosenName = state.selected !== null && state.selected !== start.selected ? (spec.selectionLabel?.(state.selected, state) ?? state.selected) : null;

    const parts: Record<string, ReactNode> = {};
    if (kpis.length)
      parts.kpis = (
        <div key="kpis" className="k-kpis" style={{ gridArea: "kpis" }}>
          {kpis.map((k) => {
            const off = (k.series ?? []).some((id) => state.hidden.has(id));
            return (
              <div key={k.id}>
                <div className="k-label">{say(k.label, state)}</div>
                <div className="k-figure"><strong>{off ? "–" : say(k.value, state)}</strong>{k.unit && <span className="k-unit">{k.unit}</span>}</div>
              </div>
            );
          })}
        </div>
      );
    if (spec.legend?.length)
      parts.legend = (
        <div key="legend" className="k-legend" style={{ gridArea: "legend" }}>
          {spec.legend.map((l) => {
            const on = !state.hidden.has(l.id);
            return (
              <label key={l.id} className={on ? "k-item" : "k-item off"}>
                <Checkbox checked={on} style={{ borderColor: l.color, backgroundColor: on ? l.color : undefined }}
                  onCheckedChange={() => set({ hidden: toggled(state.hidden, l.id, spec.legend!.map((o) => o.id)) })} />
                {l.shape && l.shape !== "box" && <i className={`k-key ${l.shape}`} style={{ color: l.color }} />}
                <span>{l.label}</span>
              </label>
            );
          })}
        </div>
      );

    const panel = (id: string) => {
      const p = spec.panels.find((o) => o.id === id)!;
      // the other panels of a pinned chart stay in the page, out of sight: `draw` is written for all of them
      const away = !!host?.only && id !== host.only;
      return (
        <Card key={id} className={away ? "k-panel k-away" : "k-panel"} style={{ gridArea: away ? undefined : id }}>
          {(p.title || host?.action) && (
            <h2>
              {p.title && <span>{say(p.title, state)}</span>}{p.unit && <span className="k-unit">{say(p.unit, state)}</span>}
              {host?.action && <span className="k-action">{host.action(id)}</span>}
            </h2>
          )}
          <div className="k-frame">
            <div className="k-body" data-panel={id} ref={(el) => { if (el) bodies.set(id, el); }} />
            {unzoom.includes(id) && (
              <Button variant="outline" size="icon-xs" className="k-unzoom" aria-label="Reset zoom" title="Reset zoom" onClick={() => resetZoom(id)}><RotateCcw /></Button>
            )}
          </div>
        </Card>
      );
    };

    // Document order follows the layout, for the narrow screen and for the keyboard.
    const stageEl = (
      <div className="k-stage" ref={(el) => { if (el) stage = el; }}
        style={{ "--areas": (solo ?? areas).map((a) => `"${a}"`).join(" "), "--columns": solo ? "minmax(0, 1fr)" : layout.columns, "--rows": solo ? (solo.length > 1 ? "auto minmax(0, 1fr)" : "minmax(0, 1fr)") : layout.rows } as React.CSSProperties}>
        {solo ? [parts.legend, ...ids.map(panel)] : inside.map((id) => (ids.includes(id) ? panel(id) : host ? null : parts[id]))}
      </div>
    );
    if (host) return stageEl;
    const usual = (id: string) => (inside.includes(id) ? null : parts[id]);
    return (
      <main className="k-page">
        <header className="k-bar">
          <div className="k-title">
            <h1>{say(spec.title, state)}</h1>
            {spec.unit && <span className="k-unit">{say(spec.unit, state)}</span>}
          </div>
          <div className="k-tools">
            {chosenName !== null && (
              <Button variant="secondary" size="sm" aria-label={`Clear selection: ${chosenName}`} onClick={() => set({ selected: start.selected })}>{chosenName} ×</Button>
            )}
            <Button variant="ghost" size="icon-sm" className={resting ? "invisible" : ""} aria-label="Reset" title="Reset" onClick={() => { ranges.clear(); set({ ...start }); }}><Undo2 /></Button>
            {controls.filter((c) => !(c.id === "limit" && c.onPlot)).map(widget)}
          </div>
        </header>
        {usual("kpis")}
        {usual("legend")}
        {stageEl}
      </main>
    );
  }

  const tipEl = document.createElement("div");
  tipEl.className = "k-tip";
  tipEl.hidden = true;
  const mount = document.createElement("div");
  mount.className = host ? "k-host" : "k-root";
  if (host) { host.into.replaceChildren(mount); document.body.append(tipEl); }
  else document.body.replaceChildren(mount, tipEl);
  const root = createRoot(mount);

  const change = (id: ControlId, value: string) => set({ [id]: value } as Partial<State>);

  function set(next: Partial<State>) {
    // Other data, other magnitudes: value axes go back to fitting it. A zoomed stretch of time stays.
    if (Object.keys(next).some((k) => k !== "selected" && k !== "picked")) for (const [id, r] of ranges) if (r.zero) ranges.delete(id);
    const swap = !!spec.replaces?.some((k) => k === "show" ? next.show !== undefined && next.show !== state.show : !!next.picked && !same(next.picked, state.picked));
    state = { ...state, ...next };
    if (state.selected && state.hidden.has(state.selected)) state.selected = start.selected; // a series that is off can't stay selected
    render(true, swap);
    host?.onState?.(state);
  }

  function render(move = false, swap = false) {
    if (move && stage) before = places(stage); // also stops a journey that is still under way
    swapped ||= swap;
    root.render(<Shell drawn={++version} />);
  }

  function drawNow() {
    if (!ready) return;
    tip(null);
    axes.clear();
    spec.draw(state, Object.fromEntries([...bodies].map(([id, el]) => [id, { el, width: el.clientWidth, height: el.clientHeight }])));
    stage.querySelectorAll<SVGGElement>(".k-axis").forEach((g) => { if (!axes.has(g)) g.remove(); });
    // a rescaled chart carries its own way back, where the reader is looking
    zoomedPanels(ids.filter((id) => [...axes].some(([g, axis]) => bodies.get(id)!.contains(g) && ranges.has(axis))));
    if (!swapped) { if (before) travel(stage, before); }
    else if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      stage.querySelectorAll(".k-body svg").forEach((svg) => svg.animate([{ opacity: 0.3 }, { opacity: 1 }], 180));
    before = undefined;
    swapped = false;
  }

  function resetZoom(panel: string) {
    for (const [g, axis] of axes) if (bodies.get(panel)!.contains(g)) ranges.delete(axis);
    render(true);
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

  // Esc takes back one thing at a time: the selection, then a filter the page holds in `picked`
  const escape = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (state.selected !== start.selected) set({ selected: start.selected });
    else if (spec.replaces?.includes("picked") && state.picked.size) set({ picked: new Set() });
  };
  addEventListener("keydown", escape);
  const close = () => {
    removeEventListener("keydown", escape);
    tipEl.remove();
    queueMicrotask(() => root.unmount()); // not inside the host's own render
  };
  render();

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

  return { tip, echo, select, pick, limit, set, axis, close };
}
