import { loadRows } from "./data";
import { flagAirports } from "./flag";
import { mount } from "./view";
import "./q2.css";

const rows = loadRows();
flagAirports(mount(rows), [...new Set(rows.map((r) => r.airport))]);
