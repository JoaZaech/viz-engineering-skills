// The airport selector is the kit's, so the one airport with a doubtful record is flagged from outside it:
// pointing at its name, or reaching it by keyboard, in the closed selector or the open list, shows the date.
import type { Ui } from "../../kit/kit";
import { airlineFlightsFrom } from "./model/strikes";

export function flagAirports(ui: Ui, airports: string[]) {
  const flagged = airports.filter((a) => airlineFlightsFrom(a));
  const named = (target: EventTarget | null) => {
    const el = (target as Element | null)?.closest?.('[role="combobox"], [role="option"]');
    const airport = el && flagged.find((a) => el.textContent?.startsWith(a));
    return airport ? { el: el!, date: airlineFlightsFrom(airport)! } : null;
  };
  const show = (date: string, at: { clientX: number; clientY: number }) => ui.tip([["Airline flights from", date]], at);
  document.addEventListener("pointermove", (e) => { const n = named(e.target); if (n) show(n.date, e); });
  document.addEventListener("pointerout", (e) => { const n = named(e.target); if (n && !n.el.contains(e.relatedTarget as Node | null)) ui.tip(null); });
  document.addEventListener("focusin", (e) => {
    const n = named(e.target);
    if (!n || !n.el.matches(":focus-visible")) return;
    const box = n.el.getBoundingClientRect();
    show(n.date, { clientX: box.left, clientY: box.bottom });
  });
  document.addEventListener("focusout", (e) => { if (named(e.target)) ui.tip(null); });
}
