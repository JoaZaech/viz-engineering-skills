// Q1's page, mounted unchanged: this file only hands it the shared airport and hears the remainder row.
import { useEffect, useRef } from "react";
import type { Ui } from "../../kit/kit";
import type { Row } from "../../data";
import { mount } from "./view";

interface Props { rows: Row[]; airport: string; open: boolean; onOpen: (open: boolean) => void }

/** `airport` "" shows all airports. */
export function TargetsView({ rows, airport, open, onOpen }: Props) {
  const into = useRef<HTMLDivElement>(null), ui = useRef<Ui | null>(null), heard = useRef(onOpen);
  heard.current = onOpen;
  useEffect(() => {
    const page = mount(rows, { into: into.current!, onState: (s) => heard.current(s.picked.has("others")) });
    ui.current = page;
    return () => page.close();
  }, [rows]);
  useEffect(() => ui.current!.set({ show: airport, picked: new Set(open ? ["others"] : []) }), [rows, airport, open]);
  return <div ref={into} className="min-h-0 flex-1" />;
}
