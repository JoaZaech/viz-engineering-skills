// The page: one ranked list of animals. A host can narrow it to one airport with `ui.set({ show: airport })`.
import { page, type Host, type Ui } from "../../kit/kit";
import { drawRanking } from "./charts/ranking";
import { ranking, type Strike } from "../../metrics/ranking";

/** The page's title and unit; a host writes them in its own title row. `rows` is the whole file. */
export function heading(rows: Strike[]) {
  const [first, last] = ranking(rows).years;
  return { title: `Damaging strikes by animal, ${first}–${last}`, unit: "strikes" };
}

/** `airport` is only needed by a host that filters by it; the page on its own passes none and sets no `show`. */
export function mount(rows: (Strike & { airport?: string })[], host?: Host): Ui {
  const all = ranking(rows);
  const ui: Ui = page({
    ...heading(rows),
    panels: [{ id: "ranking" }],
    replaces: ["show"],
    layout: { areas: ["ranking"], columns: "minmax(0, 1fr)", rows: "minmax(0, 1fr)" },
    draw(state, panels) {
      const data = state.show ? ranking(rows.filter((r) => r.airport === state.show)) : all;
      drawRanking(panels.ranking, data, state, ui);
    },
  }, host);
  return ui;
}
