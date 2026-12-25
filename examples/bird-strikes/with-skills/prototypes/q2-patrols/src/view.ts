// The page: one airport's month columns over its year table, beside its phase bars.
import { page, type Host, type Ui } from "../../kit/kit";
import { airportControl } from "../../shared";
import { drawMonths } from "./charts/months";
import { drawPhases } from "./charts/phases";
import { drawYears } from "./charts/years";
import { MONTHS_LONG, cells, months, phases, shareMax, type Strike } from "./model/strikes";

export function mount(rows: Strike[], host?: Host): Ui {
  const ui: Ui = page({
    title: "Strikes by month and phase",
    controls: [airportControl(rows)],
    panels: [
      { id: "months", title: "Strikes per year by month" },
      { id: "years", title: "Strikes by month and year" },
      { id: "phases", title: "Share of strikes by phase" },
    ],
    layout: { areas: ["months phases", "years phases"], columns: "minmax(0, 1.7fr) minmax(0, 1fr)", rows: "minmax(0, 1fr) minmax(0, 1.4fr)" },
    selectionLabel: (id) => MONTHS_LONG[Number(id) - 1],
    draw(state, panels) {
      // on the way into the stacked narrow layout a panel is briefly without a size
      if (Object.values(panels).some((p) => p.width < 100 || p.height < 60)) return;
      const month = state.selected === null ? null : Number(state.selected);
      drawMonths(panels.months, months(rows, state.show), month, ui);
      drawYears(panels.years, cells(rows, state.show), month, ui);
      drawPhases(panels.phases, phases(rows, state.show, month), shareMax(rows, state.show), month, ui);
    },
  }, host);
  return ui;
}
