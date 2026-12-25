// The one place the data file is read.
import { csvParse } from "d3";
import file from "../../data/birdstrikes.csv?raw";
import type { Strike } from "./model/strikes";

export function loadRows(): Strike[] {
  return csvParse(file, (d) => {
    const date = d["Flight Date"]!; // YYYY-MM-DD
    return {
      airport: d["Airport Name"]!,
      year: Number(date.slice(0, 4)),
      month: Number(date.slice(5, 7)),
      day: Number(date.slice(8, 10)),
      phase: d["Phase of flight"]!,
    };
  });
}
