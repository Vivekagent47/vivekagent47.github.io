import { createBrowserHistory, RouterProvider } from "@tanstack/react-router";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles.css";
import { createAppRouter } from "./router";

const router = createAppRouter(createBrowserHistory(), { client: true });
const root = document.getElementById("root")!;

// Resolve the current route (and its lazy post body) before rendering, so the first
// client render matches the prerendered HTML exactly.
router.load().then(() => {
  // Move focus to <main> after client-side route transitions so keyboard and
  // screen-reader users land on the new view (skip initial load and hash-only jumps).
  router.subscribe("onResolved", ({ fromLocation, pathChanged }) => {
    if (fromLocation && pathChanged) {
      requestAnimationFrame(() => document.getElementById("main")?.focus({ preventScroll: true }));
    }
  });

  // prerendered build has element children; dev only has the <!--app--> comment
  if (root.firstElementChild) hydrateRoot(root, <RouterProvider router={router} />);
  else createRoot(root).render(<RouterProvider router={router} />);
});
