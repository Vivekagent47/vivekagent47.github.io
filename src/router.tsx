// TanStack Router (code-based routes). The same router runs in the prerender (memory history)
// and in the browser (browser history): every page is static HTML that hydrates into an SPA.
// Route components are lazy (src/routes/*.lazy.tsx) and each post body is its own chunk,
// so a visitor only downloads the page they open.
import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  Outlet,
  type RouterHistory,
} from "@tanstack/react-router";
import { NotFound } from "./BlogPages";
import { findPost, loadPostBody } from "./blog";

// wrapInSuspense on every route: the client wraps lazy matches in <Suspense>, so the
// prerender must emit the same boundary or hydration mismatches.
const rootRoute = createRootRoute({ component: Outlet, notFoundComponent: NotFound, wrapInSuspense: true });

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", wrapInSuspense: true }).lazy(() =>
  import("./routes/home.lazy").then((m) => m.Route),
);

const blogRoute = createRoute({ getParentRoute: () => rootRoute, path: "/blog", wrapInSuspense: true }).lazy(() =>
  import("./routes/blog.lazy").then((m) => m.Route),
);

const postRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/blog/$slug",
  wrapInSuspense: true,
  loader: async ({ params }) => {
    const meta = findPost(params.slug);
    const Body = meta && (await loadPostBody(params.slug));
    if (!meta || !Body) throw notFound();
    return { meta, Body };
  },
}).lazy(() => import("./routes/post.lazy").then((m) => m.Route));

const routeTree = rootRoute.addChildren([homeRoute, blogRoute, postRoute]);

// scrollRestoration and view transitions are client-only: on the server scrollRestoration
// injects a self-removing <script>, which would break hydration.
export function createAppRouter(history: RouterHistory, { client = false } = {}) {
  const canViewTransition = client && typeof document !== "undefined" && "startViewTransition" in document;
  return createRouter({
    routeTree,
    history,
    trailingSlash: "always",
    scrollRestoration: client,
    defaultViewTransition: canViewTransition,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
