import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles.css";
import App from "./App";

const root = document.getElementById("root")!;
// prerendered build has element children; dev only has the <!--app--> comment
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
