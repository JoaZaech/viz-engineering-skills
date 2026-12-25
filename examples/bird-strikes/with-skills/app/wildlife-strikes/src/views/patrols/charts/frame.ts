// What the column chart and the year table share: one month band, so each column stands over its cells.
import * as d3 from "d3";

export const LEFT = 46, RIGHT = 6;
export const monthBand = (width: number) => d3.scaleBand<number>().domain(d3.range(1, 13)).range([LEFT, width - RIGHT]);

/** The id a month is selected and echoed by. */
export const monthId = (month: number) => `m${month}`;

/** Makes a mark work as a button, by pointer and keyboard. */
export function button<E extends SVGElement, D>(sel: d3.Selection<E, D, any, any>, label: (d: D) => string, pressed: (d: D) => boolean, press: (d: D) => void) {
  sel.attr("role", "button").attr("tabindex", 0).attr("aria-label", label).attr("aria-pressed", (d) => String(pressed(d)))
    .on("click", (_, d) => press(d))
    .on("keydown", (e: Event, d) => {
      const { key } = e as KeyboardEvent;
      if (key !== "Enter" && key !== " ") return;
      e.preventDefault();
      press(d);
    });
}
