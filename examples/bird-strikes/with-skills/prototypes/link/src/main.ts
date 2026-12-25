// Coordination only: one airport, held here, drives both cards. Each card is its question's own view, mounted unchanged.
import { mount as mountTargets, heading } from "../../q1-targets/src/view";
import { mount as mountPatrols } from "../../q2-patrols/src/view";
import { flagAirports } from "../../q2-patrols/src/flag";
import { MONTHS_LONG } from "../../q2-patrols/src/model/strikes";
import "../../q2-patrols/src/q2.css";
import "./link.css";
import { airportControl } from "../../shared";
import { loadRows } from "./data";
import { controls, type Scope } from "./controls";

const rows = loadRows();
const picker = airportControl(rows.times);
if (picker.id === "limit") throw new Error("link: the airport control is a list of choices");
const start = picker.initial;

const { title, unit } = heading(rows.animals);
document.body.innerHTML = `
  <main class="k-page link">
    <header class="k-bar">
      <div class="k-title"><h1>Wildlife strikes</h1></div>
      <div class="k-tools" id="tools"></div>
    </header>
    <div class="link-cards">
      <section class="link-card link-targets">
        <header><h2>${title}<span class="k-unit">${unit}</span></h2><div id="scope"></div></header>
        <div class="link-box" id="targets"></div>
      </section>
      <section class="link-card link-patrols">
        <div class="link-box" id="patrols"></div>
      </section>
    </div>
  </main>`;
const el = (id: string) => document.getElementById(id)!;

// The shared value, and what else the bar has to show: Q2's month (its chip) and whether Q1 is opened (Reset).
let airport = start;
let scope: Scope = "airport";
let month: string | null = null;
let opened = false;

const targets = mountTargets(rows.animals, {
  into: el("targets"),
  onState(s) {
    // Q1's `show` is the airport or "" for all airports: the bar owns that choice, the card never changes it.
    if (opened === s.picked.size > 0) return;
    opened = s.picked.size > 0;
    draw();
  },
});
const patrols = mountPatrols(rows.times, {
  into: el("patrols"),
  onState(s) {
    setAirport(s.show);
    if (s.selected === month) return;
    month = s.selected;
    draw();
  },
});
flagAirports(patrols, [...new Set(rows.times.map((r) => r.airport))]);

const shown = () => (scope === "airport" ? airport : "");

// The kit's motion keeps one animation handle for the whole document, so two cards redrawn together leave the
// first one's marks half way, rows on top of rows. When both change, Q1 therefore moves after Q2 has arrived.
const ARRIVED = 450; // the kit's journey is 350 ms
let waiting = 0;
function moveTargets(next: Parameters<typeof targets.set>[0] = {}) {
  clearTimeout(waiting);
  waiting = window.setTimeout(() => targets.set({ ...next, show: shown() }), ARRIVED);
}

function setAirport(next: string) {
  if (next === airport) return; // without this the cards would call each other forever
  airport = next;
  patrols.set({ show: airport });
  if (scope === "airport") moveTargets();
  draw();
}

function setScope(next: Scope) {
  clearTimeout(waiting); // this redraw carries the airport too
  scope = next;
  targets.set({ show: shown() });
  draw();
}

const bar = controls(el("tools"), el("scope"));
function draw() {
  bar({
    options: picker.id === "limit" ? [] : picker.options,
    airport, scope,
    month: month === null ? null : MONTHS_LONG[Number(month) - 1]!,
    resting: airport === start && scope === "airport" && month === null && !opened,
    onAirport: setAirport,
    onScope: setScope,
    onClearMonth: () => patrols.set({ selected: null }),
    onReset() {
      airport = start;
      scope = "airport";
      patrols.set({ show: start, selected: null });
      moveTargets({ picked: new Set() });
      draw();
    },
  });
}

targets.set({ show: shown() });
draw();
