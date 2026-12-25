import { createRoot } from "react-dom/client";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "./kit/kit.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);
