// The view, the shared airport and each view's settings, kept in the address so Back and a saved link restore the screen.
import { useCallback, useEffect, useState } from "react";
import { PHASES } from "./metrics/strikes";

export type View = "targets" | "patrols";
export type Scope = "all" | "airport";
export interface Selection {
  view: View;
  airport: string | null; // null: the airport with the most strikes in the loaded rows
  scope: Scope;           // Targets: all airports, or the chosen one
  month: number | null;   // Patrols
  phase: string | null;   // Patrols: the month charts count this phase alone
  open: boolean;          // Targets: the remainder row
}

export function read(search: string): Selection {
  const q = new URLSearchParams(search);
  const month = Number(q.get("month"));
  const phase = q.get("phase");
  return {
    view: q.get("view") === "patrols" ? "patrols" : "targets",
    airport: q.get("airport"),
    scope: q.get("animals") === "airport" ? "airport" : "all",
    month: Number.isInteger(month) && month >= 1 && month <= 12 ? month : null,
    phase: (PHASES as readonly string[]).includes(phase ?? "") ? phase : null,
    open: q.get("others") === "open",
  };
}

/** Defaults are left out, so a saved link keeps following the data. */
export function write(s: Selection): string {
  const q = new URLSearchParams();
  if (s.view !== "targets") q.set("view", s.view);
  if (s.airport !== null) q.set("airport", s.airport);
  if (s.scope !== "all") q.set("animals", s.scope);
  if (s.month !== null) q.set("month", String(s.month));
  if (s.phase !== null) q.set("phase", s.phase);
  if (s.open) q.set("others", "open");
  return q.size ? `?${q}` : "";
}

export function useSelection() {
  const [selection, setSelection] = useState(() => read(location.search));
  useEffect(() => {
    const back = () => setSelection(read(location.search));
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  const update = useCallback((next: Partial<Selection>) => {
    const now = read(location.search), query = write({ ...now, ...next });
    if (query === write(now)) return;
    history.pushState(null, "", query || location.pathname);
    setSelection(read(query));
  }, []);
  return [selection, update] as const;
}
