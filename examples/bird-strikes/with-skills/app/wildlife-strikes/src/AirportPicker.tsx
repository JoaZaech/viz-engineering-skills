// The one airport both views read: a searchable list of the airports in the rows, with their strike counts.
// Where a view can pool them all, the list starts with that choice and the button shows it, so it never names an airport the chart does not.
import { useState } from "react";
import { ChevronsUpDown, PlaneTakeoff } from "lucide-react";
import { Button } from "@/kit/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/kit/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/kit/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/kit/ui/tooltip";
import { airlineFlightsFrom } from "./metrics/strikes";

/** `all` offers every airport at once, under this label; it is the value "". `near` is listed right after it. */
interface Props { options: { value: string; label: string }[]; value: string; onChange: (airport: string) => void; all?: string; near?: string }

/** The one airport with a doubtful early record is flagged on its name, by pointer or keyboard focus. */
const flag = (airport: string) => {
  const date = airlineFlightsFrom(airport);
  return date && `Airline flights from ${date}`;
};

export function AirportPicker({ options, value, onChange, all, near }: Props) {
  const [open, setOpen] = useState(false);
  const label = value === "" && all ? all : options.find((o) => o.value === value)?.label ?? value;
  const trigger = (
    <PopoverTrigger asChild>
      <Button variant="outline" size="sm" role="combobox" aria-expanded={open} aria-label={`Airport: ${label}`} title={flag(value) ? undefined : label} className="w-80 justify-between bg-card">
        <PlaneTakeoff data-icon="inline-start" />
        <span className="flex-1 truncate text-left">{label}</span>
        <ChevronsUpDown data-icon="inline-end" />
      </Button>
    </PopoverTrigger>
  );
  const item = (o: { value: string; label: string }) => (
    <CommandItem key={o.value || "all"} value={o.value || all} data-checked={o.value === value} onSelect={() => { setOpen(false); onChange(o.value); }}>
      {flag(o.value) ? (
        <Tooltip>
          <TooltipTrigger asChild><span className="min-w-0 flex-1 truncate">{o.label}</span></TooltipTrigger>
          <TooltipContent side="left">{flag(o.value)}</TooltipContent>
        </Tooltip>
      ) : (
        <span className="min-w-0 flex-1 truncate" title={o.label}>{o.label}</span>
      )}
    </CommandItem>
  );
  const first = all ? [{ value: "", label: all }, ...options.filter((o) => o.value === near)] : [];
  return (
    <Popover open={open} onOpenChange={setOpen}>
      {flag(value) ? (
        <Tooltip>
          <TooltipTrigger asChild>{trigger}</TooltipTrigger>
          <TooltipContent side="bottom">{flag(value)}</TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      {/* Esc closes the list only: it must not also clear the selected month */}
      <PopoverContent align="end" className="w-96 p-0" onKeyDown={(e) => e.key === "Escape" && e.stopPropagation()}>
        <Command>
          <CommandInput placeholder="Airport" aria-label="Find an airport" />
          <CommandList>
            <CommandEmpty>No airport matches</CommandEmpty>
            {all && <CommandGroup className="border-b border-border">{first.map(item)}</CommandGroup>}
            <CommandGroup>{options.filter((o) => !first.some((f) => f.value === o.value)).map(item)}</CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
