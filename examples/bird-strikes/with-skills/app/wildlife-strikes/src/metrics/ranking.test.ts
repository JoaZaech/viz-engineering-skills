import { describe, expect, test } from "vitest";
import { loadRows } from "../data";
import { ranking, type Animal, type Strike } from "./ranking";

const rows = await loadRows();
const data = ranking(rows);
const figures = (a: Animal) => [a.name, a.damaging, a.strikes, Math.round(a.share! * 100)];

describe("the real file", () => {
  test("counts every row once, 1,061 damaging", () => {
    const all = [...data.named, ...data.others, ...data.unidentified];
    expect(all).toHaveLength(37);
    expect(all.reduce((n, a) => n + a.strikes, 0)).toBe(10000);
    expect(all.reduce((n, a) => n + a.damaging, 0)).toBe(1061);
    expect(all.filter((a) => a.damaging > 0)).toHaveLength(28);
    expect([data.namedDamaging, data.unidentifiedDamaging]).toEqual([334, 727]);
    expect(data.years).toEqual([1990, 2002]);
  });

  test("short list: ten named animals by damaging strikes", () => {
    expect(data.named).toHaveLength(10);
    expect(data.named.slice(0, 3).map(figures)).toEqual([
      ["Canada goose", 106, 190, 56],
      ["Rock pigeon", 43, 232, 19],
      ["Red-tailed hawk", 28, 100, 28],
    ]);
    expect(data.named.map((a) => a.damaging)).toEqual([...data.named.map((a) => a.damaging)].sort((a, b) => b - a));
    expect(data.named.reduce((n, a) => n + a.damaging, 0)).toBe(301);
    expect(data.named[9].damaging).toBe(14);
    expect(figures(data.named.find((a) => a.name === "White-tailed deer")!)).toEqual(["White-tailed deer", 20, 34, 59]);
    expect(figures(data.named.find((a) => a.name === "European starling")!)).toEqual(["European starling", 21, 319, 7]);
  });

  test("the other 23 named animals hold 33 damaging strikes, none more than 6", () => {
    expect(data.others).toHaveLength(23);
    expect(data.others.reduce((n, a) => n + a.damaging, 0)).toBe(33);
    expect(data.others[0].damaging).toBe(6);
  });

  test("the four unidentified rows, most damage first", () => {
    expect(data.unidentified.map((a) => [a.name, a.damaging, a.strikes])).toEqual([
      ["Unidentified medium bird", 428, 3372],
      ["Unidentified large bird", 178, 436],
      ["Unidentified small bird", 117, 3572],
      ["Unidentified bird or bat", 4, 629],
    ]);
  });

  test("damage levels add up, and 201 have none stated", () => {
    const all = [...data.named, ...data.others, ...data.unidentified];
    for (const a of all) expect(a.minor + a.substantial + a.unstated).toBe(a.damaging);
    expect(all.reduce((n, a) => n + a.minor, 0)).toBe(549);
    expect(all.reduce((n, a) => n + a.substantial, 0)).toBe(311);
    expect(all.reduce((n, a) => n + a.unstated, 0)).toBe(201);
    expect(all.find((a) => a.name === "Zebra dove")!.sizes).toEqual(["Small", "Medium"]);
  });
});

describe("altered rows", () => {
  test("without Canada goose the list moves up and stays ten long", () => {
    const d = ranking(rows.filter((r) => r.species !== "Canada goose"));
    expect(d.named[0].name).toBe("Rock pigeon");
    expect(d.named).toHaveLength(10);
    expect(d.others).toHaveLength(22);
    expect(d.namedDamaging).toBe(334 - 106);
  });

  test("an unidentified value with no strike still has its row, without a share", () => {
    const d = ranking(rows.filter((r) => r.species !== "Unknown bird or bat"));
    expect(d.unidentified).toHaveLength(4);
    expect(d.unidentified[3]).toMatchObject({ name: "Unidentified bird or bat", strikes: 0, share: null });
  });

  test("ties go by share, then name; an animal without damage never makes the short list", () => {
    const s = (species: string, damage: string): Strike => ({ species, damage, size: "Small", year: 2000 });
    const d = ranking([s("B", "Minor"), s("B", "None"), s("C", "Minor"), s("A", "B"), s("A", "None"), s("D", "None")]);
    expect(d.named.map((a) => a.name)).toEqual(["C", "A", "B"]);
    expect(d.others.map((a) => a.name)).toEqual(["D"]);
    expect(d.named[1].unstated).toBe(1);
  });
});
