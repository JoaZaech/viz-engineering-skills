// The data seam: the only place rows come from. Live data changes this function's body alone.
import { csvParse } from "d3";
import file from "../data/birdstrikes.csv?raw";
import type { Strike as AnimalStrike } from "./metrics/ranking";
import type { Strike as TimeStrike } from "./metrics/strikes";

/** One strike report, with the fields both views read. */
export type Row = AnimalStrike & TimeStrike;

export async function loadRows(): Promise<Row[]> {
  return csvParse(file, (d) => {
    const date = d["Flight Date"]!; // YYYY-MM-DD
    return {
      airport: d["Airport Name"]!,
      year: Number(date.slice(0, 4)),
      month: Number(date.slice(5, 7)),
      day: Number(date.slice(8, 10)),
      phase: d["Phase of flight"]!,
      species: d["Wildlife Species"]!,
      damage: d["Effect Amount of damage"]!,
      size: d["Wildlife Size"]!,
    };
  });
}
