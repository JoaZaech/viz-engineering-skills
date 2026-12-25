// Q2's page: this file only hands it the shared airport, the selected month and the selected phase.
import { useEffect, useRef } from "react";
import type { Ui } from "../../kit/kit";
import type { Row } from "../../data";
import { mount, phaseOf } from "./view";
import "./q2.css";

interface Props { rows: Row[]; airport: string; month: number | null; phase: string | null; onSelect: (s: { month: number | null; phase: string | null }) => void }

export function PatrolsView({ rows, airport, month, phase, onSelect }: Props) {
  const into = useRef<HTMLDivElement>(null), ui = useRef<Ui | null>(null), heard = useRef(onSelect);
  heard.current = onSelect;
  useEffect(() => {
    const page = mount(rows, { into: into.current!, onState: (s) => heard.current({ month: s.selected === null ? null : Number(s.selected), phase: phaseOf(s) || null }) });
    ui.current = page;
    return () => page.close();
  }, [rows]);
  useEffect(() => ui.current!.set({ show: airport, selected: month === null ? null : String(month), picked: new Set(phase ? [phase] : []) }), [rows, airport, month, phase]);
  return <div ref={into} className="min-h-0 flex-1" />;
}
