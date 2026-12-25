// The one place the data file is read.
import * as d3 from "d3";
import raw from "../../data/birdstrikes.csv?raw";
import type { Strike } from "./model/ranking";

export const loadRows = (): Strike[] =>
  d3.csvParse(raw).map((r) => ({
    species: r["Wildlife Species"]!,
    damage: r["Effect Amount of damage"]!,
    size: r["Wildlife Size"]!,
    year: Number(r["Flight Date"]!.slice(0, 4)),
  }));
