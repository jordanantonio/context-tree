import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import "./style.css";

const report = JSON.parse(document.getElementById("report")!.textContent!);
createRoot(document.getElementById("root")!).render(<App {...report} />);
