// The year table's ramp, from docs/visualization/colors.md (`strikes`, year-by-month cells).
import * as d3 from "d3";

/** max = the chosen airport's largest year × month count */
export const strikesRamp = (max: number) =>
  d3.scaleSequential(d3.interpolateLab("#e8ecf0", "#2f3e4e")).domain([0, max || 1]);

/** black or white, whichever contrasts more with the cell fill */
export const cellText = (fill: string) => {
  const { r, g, b } = d3.rgb(fill);
  const [R, G, B] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * R + 0.7152 * G + 0.0722 * B;
  return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? "#000000" : "#ffffff";
};
