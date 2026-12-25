// The link page's rows, read through the two questions' own loaders: the file is not parsed a third way.
import { loadRows as animalRows } from "../../q1-targets/src/data";
import { loadRows as timeRows } from "../../q2-patrols/src/data";

export function loadRows() {
  const times = timeRows();
  const animals = animalRows();
  // Both loaders keep every row of the file in file order, so row i is the same strike in both.
  if (animals.length !== times.length) throw new Error("link: the two loaders no longer read the same rows");
  return { times, animals: animals.map((r, i) => ({ ...r, airport: times[i]!.airport })) };
}
