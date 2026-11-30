import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
// @ts-expect-error CSS imports are handled by the bundler.
import "./style.css";
const rootElement = document.getElementById("root");
if (!rootElement) {
    throw new Error('Could not find the app root element.');
}
createRoot(rootElement).render(<StrictMode>
    <App />
  </StrictMode>);
