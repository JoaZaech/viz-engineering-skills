// The frame: menu, title row with the shared airport, and the current view.
import { useEffect, useMemo, useState } from "react";
import { RotateCw, X } from "lucide-react";
import { Button } from "@/kit/ui/button";
import { SidebarInset, SidebarProvider } from "@/kit/ui/sidebar";
import { Skeleton } from "@/kit/ui/skeleton";
import { TooltipProvider } from "@/kit/ui/tooltip";
import { AirportPicker } from "./AirportPicker";
import { AppMenu } from "./AppMenu";
import { loadRows, type Row } from "./data";
import { peaks, topTarget } from "./metrics/headlines";
import { MONTHS_LONG } from "./metrics/strikes";
import { useSelection } from "./selection";
import { airportControl } from "./shared";
import { PatrolsView } from "./views/patrols/PatrolsView";
import { TargetsView } from "./views/targets/TargetsView";
import { heading } from "./views/targets/view";

/** The rows, with the loading and failed states a live source will need. */
function useRows() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setFailed(false);
    loadRows().then(setRows, () => setFailed(true));
  }, [attempt]);
  return { rows, failed, retry: () => setAttempt((n) => n + 1) };
}

const Message = ({ text, children }: { text: string; children?: React.ReactNode }) => (
  <main className="flex h-svh flex-col items-center justify-center gap-3">{text}{children}</main>
);

export default function App() {
  const { rows, failed, retry } = useRows();
  if (failed) return <Message text="The data did not load"><Button variant="outline" size="sm" onClick={retry}><RotateCw data-icon="inline-start" />Retry</Button></Message>;
  if (!rows) return <main className="flex h-svh gap-3 p-4" aria-label="Loading"><Skeleton className="h-full w-52" /><Skeleton className="h-full flex-1" /></main>;
  if (!rows.length) return <Message text="No strike reports in the data" />;
  return <Workspace rows={rows} />;
}

function Workspace({ rows }: { rows: Row[] }) {
  const [sel, update] = useSelection();
  const airports = useMemo(() => {
    const c = airportControl(rows);
    if (c.id === "limit") throw new Error("the airport control is a list");
    return c;
  }, [rows]);
  // an airport a saved link names but the rows no longer hold falls back to the default
  const airport = airports.options.some((o) => o.value === sel.airport) ? sel.airport! : airports.initial;
  const everywhere = `All ${airports.options.length} airports`;
  const shown = sel.scope === "airport" ? airport : "";
  const target = useMemo(() => topTarget(rows, shown), [rows, shown]);
  const patrol = useMemo(() => peaks(rows, airport), [rows, airport]);
  const { title, unit } = useMemo(() => heading(rows), [rows]);
  const patrols = sel.view === "patrols";
  const month = sel.month === null ? null : MONTHS_LONG[sel.month - 1];

  return (
    <TooltipProvider delayDuration={200}>
      <SidebarProvider className="h-svh min-h-[620px]" style={{ "--sidebar-width": "14rem" } as React.CSSProperties}>
        <AppMenu view={sel.view} onView={(view) => update({ view })} target={target} targetAt={shown || everywhere} patrol={patrol} patrolAt={airport} />
        <SidebarInset className="min-h-0 min-w-0 gap-3 bg-background p-4">
          <header className="k-bar">
            <div className="k-title">
              <h1>{patrols ? "Strikes by month and phase" : title}</h1>
              {/* a month chosen on Patrols does not narrow this list */}
              {!patrols && <span className="k-unit">{unit} · all months{month ? `, not only ${month}` : ""}</span>}
            </div>
            <div className="k-tools">
              {patrols && [{ name: sel.phase, clear: { phase: null } }, { name: month, clear: { month: null } }].map(({ name, clear }) => name && (
                <Button key={name} variant="secondary" size="sm" aria-label={`Clear selection: ${name}`} onClick={() => update(clear)}>
                  {name}<X data-icon="inline-end" />
                </Button>
              ))}
              {/* The control shows what the view shows: Targets can pool all airports, and picking one there asks for its animals. */}
              <AirportPicker options={airports.options} value={patrols ? airport : shown}
                all={patrols ? undefined : everywhere} near={airport}
                onChange={(a) => update(a === "" ? { scope: "all" } : { airport: a === airports.initial ? null : a, ...(patrols ? {} : { scope: "airport" }) })} />
            </div>
          </header>
          {patrols ? (
            <PatrolsView rows={rows} airport={airport} month={sel.month} phase={sel.phase} onSelect={update} />
          ) : (
            <TargetsView rows={rows} airport={shown} open={sel.open} onOpen={(open) => update({ open })} />
          )}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
