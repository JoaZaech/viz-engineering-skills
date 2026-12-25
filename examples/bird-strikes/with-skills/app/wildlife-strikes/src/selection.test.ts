import { describe, expect, test } from "vitest";
import { read, write } from "./selection";

describe("address", () => {
  test("the start screen needs no query", () => {
    expect(read("")).toEqual({ view: "targets", airport: null, scope: "all", month: null, phase: null, open: false });
    expect(write(read(""))).toBe("");
  });
  test("a full screen comes back as it was", () => {
    const s = { view: "patrols", airport: "DALLAS/FORT WORTH INTL ARPT", scope: "airport", month: 10, phase: "Approach", open: true } as const;
    expect(read(write(s))).toEqual(s);
  });
  test("nonsense falls back to the defaults", () => {
    expect(read("?view=x&month=13&animals=y&phase=z")).toMatchObject({ view: "targets", month: null, scope: "all", phase: null });
  });
});
