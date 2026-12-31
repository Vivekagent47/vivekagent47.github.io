// Build-time prerender: renders every route to static HTML with its own <head>.
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { Suspense } from "react";
import { prerender } from "react-dom/static";
import { posts } from "./blog";
import { createAppRouter } from "./router";
import { blogHead, postHead, SITE, type PageHead } from "./seo";

export type StaticPage = { path: string; file: string; html: string; head: string; lastmod?: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function headTags(h: PageHead) {
  const url = SITE + h.path;
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<meta property="og:type" content="${h.type}" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...(h.jsonLd ? [`<script type="application/ld+json">${JSON.stringify(h.jsonLd).replace(/</g, "\\u003c")}</script>`] : []),
  ].join("\n    ");
}

async function renderPath(path: string) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }));
  await router.load();
  // In the browser, <Matches> wraps everything in a <Suspense> that the server render skips;
  // add the same boundary here so the prerendered comment markers match and hydration succeeds.
  const { prelude } = await prerender(
    <Suspense>
      <RouterProvider router={router} />
    </Suspense>,
  );
  return await new Response(prelude).text();
}

const notFoundHead: PageHead = {
  title: "Page not found | Vivek Chauhan",
  description: "This page does not exist.",
  path: "/404/",
  type: "website",
};

export async function pages(): Promise<StaticPage[]> {
  const routes: Array<{ path: string; file: string; head?: PageHead; lastmod?: string }> = [
    // homepage keeps the richer head already written in index.html (Person JSON-LD etc.)
    { path: "/", file: "index.html" },
    { path: "/blog/", file: "blog/index.html", head: blogHead, lastmod: posts[0]?.date },
    ...posts.map((p) => ({
      path: `/blog/${p.slug}/`,
      file: `blog/${p.slug}/index.html`,
      head: postHead(p),
      lastmod: p.updated ?? p.date,
    })),
    // served by Cloudflare for unknown URLs (wrangler.jsonc not_found_handling)
    { path: "/this-page-does-not-exist/", file: "404.html", head: notFoundHead },
  ];
  const out: StaticPage[] = [];
  for (const r of routes) {
    out.push({ path: r.path, file: r.file, html: await renderPath(r.path), head: r.head ? headTags(r.head) : "", lastmod: r.lastmod });
  }
  return out;
}
