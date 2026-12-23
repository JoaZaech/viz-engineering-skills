// node --test skills/viz-prototype/tests/kit.test.ts      (Node 23.6 or later runs TypeScript directly)
import test from "node:test";
import assert from "node:assert/strict";
import { checked, clamped, placed, stretched, toggled, widgetFor, zoomed, type Control, chosen } from "../kit/rules.ts";

const choice = (id: "period" | "interval" | "show", n = 2): Control =>
  ({ id, initial: "0", options: Array.from({ length: n }, (_, i) => ({ value: String(i), label: `Option ${i}` })) });
const limit: Control = { id: "limit", min: 0, max: 10, step: 1, initial: 5, format: String };

test("controls come out in the fixed order", () => {
  assert.deepEqual(checked([limit, choice("period")]).map((c) => c.id), ["period", "limit"]);
});
test("a third control, a repeat and an unknown id are refused", () => {
  assert.throws(() => checked([choice("period"), choice("interval"), choice("show")]), /at most 2/);
  assert.throws(() => checked([choice("show"), choice("show")]), /twice/);
  assert.throws(() => checked([{ ...choice("show"), id: "scale" } as unknown as Control]), /unknown/);
});
test("a control must start on something it offers", () => {
  assert.throws(() => checked([{ ...choice("show"), initial: "x" } as Control]), /does not have/);
  assert.throws(() => checked([{ ...limit, initial: 11 } as Control]), /outside/);
  assert.throws(() => checked([choice("show", 1)]), /two options/);
});
test("the widget follows from the number of options", () => {
  assert.equal(widgetFor(choice("show", 5)), "segments");
  assert.equal(widgetFor(choice("show", 6)), "select");
  assert.equal(widgetFor(limit), "slider");
});
test("a layout places every panel once, as a rectangle, and nothing else", () => {
  const at = (...areas: string[]) => ({ areas, columns: "1fr 1fr", rows: "1fr 1fr" });
  assert.ok(placed(at("a b", "a b"), ["a", "b"]));
  assert.ok(placed(at("a kpis", "a b"), ["a", "b"], ["kpis", "legend"])); // other parts may be placed, or left out
  assert.throws(() => placed(at("a a", "a b"), ["a", "b"]), /rectangle/);
  assert.throws(() => placed(at("a a", ". ."), ["a", "b"]), /leaves out b/);
  assert.throws(() => placed(at("a kpi", "b b"), ["a", "b"]), /does not have/);
  assert.throws(() => placed(at("a", "b b"), ["a", "b"]), /different numbers/);
});
test("rescaling keeps zero in place, time inside the data, and both within limits", () => {
  assert.deepEqual(stretched([-50, 100], [-50, 100], 0.5, 0), [-25, 50]);
  assert.deepEqual(stretched([0, 100], [0, 100], 0, 0), [0, 2]);
  assert.deepEqual(stretched([0, 100], [0, 100], 99, 0), [0, 300]);
  assert.deepEqual(zoomed([0, 100], [0, 100], 0.5, 20), [10, 60]);
  assert.deepEqual(zoomed([10, 60], [0, 100], 9, 20), [0, 100]);
  assert.deepEqual(clamped([80, -5], [0, 100]), [0, 80]);
  assert.deepEqual(clamped([120, 140], [0, 100]), [0, 100]);
});
test("a legend entry toggles, and the last one shown stays on", () => {
  const off = toggled(new Set(), "a", ["a", "b"]);
  assert.deepEqual([...off], ["a"]);
  assert.equal(toggled(off, "a", ["a", "b"]).size, 0);
  assert.equal(toggled(off, "b", ["a", "b"]), off);
});

test("a comparison holds five at most; a sixth replaces the oldest", () => {
  let p: ReadonlySet<string> = new Set();
  for (const id of ["a", "b", "c", "d", "e", "f"]) p = chosen(p, id);
  assert.deepEqual([...p], ["b", "c", "d", "e", "f"]);
  assert.deepEqual([...chosen(p, "c")], ["b", "d", "e", "f"]);
});
