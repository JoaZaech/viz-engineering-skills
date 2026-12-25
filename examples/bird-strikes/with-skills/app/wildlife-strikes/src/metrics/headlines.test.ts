import { describe, expect, test } from "vitest";
import { loadRows } from "../data";
import { peaks, topTarget } from "./headlines";

const rows = await loadRows();
const DFW = "DALLAS/FORT WORTH INTL ARPT";

describe("menu figures", () => {
  test("all airports: Canada goose, 106 damaging", () => {
    expect(topTarget(rows, "")).toEqual({ name: "Canada goose", damaging: 106, tied: 0 });
  });
  test("Dallas/Fort Worth: Rock pigeon; October 10.4 a year; Approach 377 of 908", () => {
    expect(topTarget(rows, DFW)).toEqual({ name: "Rock pigeon", damaging: 10, tied: 0 });
    const p = peaks(rows, DFW)!;
    expect([p.months, p.perYear.toFixed(1), p.phases, Math.round(p.share * 100)]).toEqual(["Oct", "10.4", "Approach", 42]);
  });
  test("an airport with no damaging named animal, or no strike at all, says so", () => {
    expect(topTarget(rows.filter((r) => r.damage === "None"), "")).toBeNull();
    expect(peaks(rows, "NOWHERE")).toBeNull();
  });
  test("every airport has a month and a phase", () => {
    for (const a of new Set(rows.map((r) => r.airport))) expect(peaks(rows, a)).not.toBeNull();
  });
});
