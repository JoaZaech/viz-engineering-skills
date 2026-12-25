// The link page's own controls, from the same parts as the prototype pages: the cards draw panels alone.
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { Undo2 } from "lucide-react";
import { Button } from "../../kit/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../kit/ui/select";
import { ToggleGroup, ToggleGroupItem } from "../../kit/ui/toggle-group";

export type Scope = "airport" | "all";

export interface Bar {
  options: { value: string; label: string }[];
  airport: string;
  scope: Scope;
  month: string | null;
  resting: boolean;
  onAirport: (airport: string) => void;
  onScope: (scope: Scope) => void;
  onClearMonth: () => void;
  onReset: () => void;
}

const ITEM = "px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground";

export function controls(tools: HTMLElement, scopeAt: HTMLElement) {
  const root = createRoot(tools);
  return (p: Bar) =>
    root.render(
      <>
        {p.month !== null && (
          <Button variant="secondary" size="sm" aria-label={`Clear selection: ${p.month}`} onClick={p.onClearMonth}>{p.month} ×</Button>
        )}
        <Button variant="ghost" size="icon-sm" className={p.resting ? "invisible" : ""} aria-label="Reset" title="Reset" onClick={p.onReset}><Undo2 /></Button>
        <div className="k-control">
          <span className="k-name">Show</span>
          <Select value={p.airport} onValueChange={p.onAirport}>
            <SelectTrigger size="sm" aria-label="Show" className="bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>{p.options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {createPortal(
          <ToggleGroup type="single" variant="outline" size="sm" aria-label="Animals at" value={p.scope} onValueChange={(v) => v && p.onScope(v as Scope)}>
            <ToggleGroupItem value="airport" className={ITEM}>This airport</ToggleGroupItem>
            <ToggleGroupItem value="all" className={ITEM}>All {p.options.length} airports</ToggleGroupItem>
          </ToggleGroup>,
          scopeAt,
        )}
      </>,
    );
}
