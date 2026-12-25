// The menu of views, in story order, each entry with its headline figure and the airports that figure is about.
import { CalendarDays, Crosshair } from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/kit/ui/sidebar";
import type { peaks, topTarget } from "./metrics/headlines";
import { count, perYear, percent } from "./shared";
import type { View } from "./selection";

interface Props {
  view: View;
  onView: (view: View) => void;
  target: ReturnType<typeof topTarget>;
  targetAt: string;
  patrol: ReturnType<typeof peaks>;
  patrolAt: string;
}

export function AppMenu({ view, onView, target, targetAt, patrol, patrolAt }: Props) {
  const entries = [
    {
      id: "targets" as const, name: "Targets", Icon: Crosshair, at: targetAt,
      figures: target
        ? [[target.name + (target.tied ? ` +${target.tied}` : ""), `${count(target.damaging)} damaging`]]
        : [["No named animal", "0 damaging"]],
    },
    {
      id: "patrols" as const, name: "Patrols", Icon: CalendarDays, at: patrolAt,
      figures: patrol ? [[patrol.months, `${perYear(patrol.perYear)} a year`], [patrol.phases, `${percent(patrol.share)} of strikes`]] : [],
    },
  ];
  return (
    <Sidebar collapsible="none" className="border-r border-sidebar-border">
      <SidebarHeader className="px-4 py-4 text-base font-semibold">Wildlife strikes</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-2">
            {entries.map(({ id, name, Icon, at, figures }) => (
              <SidebarMenuItem key={id}>
                <SidebarMenuButton isActive={view === id} aria-current={view === id ? "page" : undefined} onClick={() => onView(id)}
                  className="h-auto flex-col items-stretch gap-1 py-2.5 data-active:shadow-[inset_3px_0_0_var(--strong)]">
                  <span className="flex items-center gap-2 text-sm font-semibold"><Icon />{name}</span>
                  {figures.map(([what, value]) => (
                    <span key={what} className="flex justify-between gap-2 text-[13px] font-normal">
                      <span className="truncate" title={what}>{what}</span>
                      <span className="shrink-0 font-semibold tabular-nums">{value}</span>
                    </span>
                  ))}
                  <span className="truncate text-[11px] font-normal text-[var(--text)]" title={at}>{at}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
