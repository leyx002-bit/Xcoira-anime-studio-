import "./styles.css";
import { createStudioShell } from "./studio/shell";
const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("XCOIRA could not find its application root.");
root.append(createStudioShell());