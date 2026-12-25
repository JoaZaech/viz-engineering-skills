// The model against the real data file, with the figures the block docs state.
import { describe, expect, test } from "vitest";
import { loadRows } from "../data";
import { PHASES, airlineFlightsFrom, cells, months, phases, shareMax, span, yearsOf } from "./strikes";

const rows = await loadRows();
const DFW = "DALLAS/FORT WORTH INTL ARPT", DENVER = "DENVER INTL AIRPORT";
const airports = [...new Set(rows.map((r) => r.airport))];
const at = (a: string) => rows.filter((r) => r.airport === a);

describe("data", () => {
  test("10,000 reports at 50 airports, each in one of the seven phases", () => {
    expect(rows.length).toBe(10000);
    expect(airports.length).toBe(50);
    expect(rows.every((r) => (PHASES as readonly string[]).includes(r.phase))).toBe(true);
    expect(at(DFW).length).toBe(908);
  });
});

describe("record", () => {
  test("January 1990 to 25 July 2002, Denver from March 1995", () => {
    expect(span(rows, DFW)).toEqual({ start: 1990 * 12, end: 2002 * 12 + 6, endDay: 25 });
    expect(yearsOf(span(rows, DFW)).length).toBe(13);
    expect(yearsOf(span(rows, DENVER))).toEqual([1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002]);
  });
  test("years on record per month", () => {
    expect(months(rows, DFW).map((m) => m.years)).toEqual([13, 13, 13, 13, 13, 13, 13, 12, 12, 12, 12, 12]);
    expect(months(rows, DENVER).map((m) => m.years)).toEqual([7, 7, 8, 8, 8, 8, 8, 7, 7, 7, 7, 7]);
  });
  test("an airport with no strike in a year still has that year on record", () => {
    const midway = airports.find((a) => a.includes("MIDWAY"))!;
    expect(yearsOf(span(rows, midway))[0]).toBe(1990);
  });
});

describe("months", () => {
  test("Dallas/Fort Worth peaks in September and October", () => {
    const m = months(rows, DFW);
    expect([m[0], m[8], m[9]].map((d) => d.perYear.toFixed(1))).toEqual(["2.3", "10.1", "10.4"]);
  });
  test("every airport's months add up to its strikes", () => {
    for (const a of airports) expect(months(rows, a).reduce((s, m) => s + m.strikes, 0)).toBe(at(a).length);
  });
});

describe("year table", () => {
  test("151 cells, 89 at Denver, none after July 2002", () => {
    const c = cells(rows, DFW);
    expect(c.cells.length).toBe(151);
    expect(c.max).toBe(22);
    expect(c.cells.at(-1)).toMatchObject({ year: 2002, month: 7, cutOff: 25 });
    expect(c.cells.filter((d) => d.cutOff !== null).length).toBe(1);
    expect(cells(rows, DENVER).cells.length).toBe(89);
  });
  test("cells add up to the airport's strikes", () => {
    for (const a of airports) expect(cells(rows, a).cells.reduce((s, c) => s + c.strikes, 0)).toBe(at(a).length);
  });
  test("October had more strikes than January in all 12 full years, and was the top month in 4", () => {
    const c = cells(rows, DFW).cells;
    const of = (y: number) => c.filter((d) => d.year === y);
    const full = yearsOf(span(rows, DFW)).filter((y) => of(y).length === 12);
    expect(full.length).toBe(12);
    expect(full.filter((y) => of(y)[9].strikes > of(y)[0].strikes).length).toBe(12);
    expect(full.filter((y) => of(y)[9].strikes === Math.max(...of(y).map((d) => d.strikes))).length).toBe(4);
  });
});

describe("months and years of one phase", () => {
  test("add up to the phase's strikes, over the same record", () => {
    for (const p of phases(rows, DFW)) {
      expect(months(rows, DFW, p.phase).reduce((s, m) => s + m.strikes, 0)).toBe(p.strikes);
      expect(cells(rows, DFW, p.phase).cells.reduce((s, c) => s + c.strikes, 0)).toBe(p.strikes);
    }
    // a phase with no strike keeps every month and year on record
    expect(cells(rows, DFW, "Parked").cells.length).toBe(151);
    expect(months(rows, DFW, "Parked").map((m) => m.years)).toEqual(months(rows, DFW).map((m) => m.years));
  });
});

describe("phases", () => {
  test("flight order, all seven kept", () => {
    expect(phases(rows, DFW).map((p) => p.phase)).toEqual([...PHASES]);
    expect(phases(rows, DFW).map((p) => p.strikes)).toEqual([0, 3, 121, 187, 39, 377, 181]);
    expect(phases(rows, DFW)[5].share).toBeCloseTo(377 / 908);
  });
  test("no month chosen: no month figures", () => {
    expect(phases(rows, DFW).every((p) => p.monthStrikes === null && p.monthShare === null)).toBe(true);
  });
  test("October at Dallas/Fort Worth", () => {
    const p = phases(rows, DFW, 10);
    expect(p.map((d) => d.monthStrikes)).toEqual([0, 0, 13, 34, 5, 52, 21]);
    expect(p.reduce((s, d) => s + d.monthShare!, 0)).toBeCloseTo(1);
    expect(p[5].monthShare).toBeCloseTo(52 / 125);
  });
  test("a month with no strike has no shares", () => {
    const empty = airports.flatMap((a) => months(rows, a).filter((m) => !m.strikes).map((m) => [a, m.month] as const));
    expect(empty.length).toBe(8);
    for (const [a, month] of empty) expect(phases(rows, a, month).every((p) => p.monthShare === null && p.monthStrikes === 0)).toBe(true);
  });
  test("the share axis covers the year and every month", () => {
    expect(shareMax(rows, DFW)).toBeCloseTo(0.505, 3);
    for (const a of airports)
      for (let m = 1; m <= 12; m++)
        for (const p of phases(rows, a, m)) expect(Math.max(p.share, p.monthShare ?? 0)).toBeLessThanOrEqual(shareMax(rows, a));
  });
});

test("only Austin-Bergstrom is flagged", () => {
  expect(airports.filter((a) => airlineFlightsFrom(a))).toEqual(["AUSTIN-BERGSTROM INTL"]);
  expect(at("AUSTIN-BERGSTROM INTL").filter((r) => r.year * 10000 + r.month * 100 + r.day < 19990523).length).toBe(88);
});
