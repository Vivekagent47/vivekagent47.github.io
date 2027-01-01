// Per-page <head> data. The prerender writes it into each static HTML file;
// usePageHead keeps title/description/canonical right during client-side navigation.
import { useEffect } from "react";

export const SITE = "https://vivekchauhan.dev";
const author = { "@type": "Person", name: "Vivek Chauhan", url: SITE + "/" };

export type PageHead = {
  title: string;
  description: string;
  path: string;
  type: "website" | "article" | "profile";
  jsonLd?: object;
};

export const homeHead: PageHead = {
  title: "Vivek Chauhan — Full-stack, Data & AI Engineer",
  description:
    "Software engineer (~5 years) based in India building full-stack products (React, TypeScript, Python, Go), data pipelines (BigQuery, Airflow, dbt) and production AI (LangGraph, MCP). Open to remote and visa-sponsored roles worldwide.",
  path: "/",
  type: "profile",
};

export const blogHead: PageHead = {
  title: "Blog | Vivek Chauhan",
  description: "Writing by Vivek Chauhan on databases, backend engineering and working with AI.",
  path: "/blog/",
  type: "website",
  jsonLd: { "@context": "https://schema.org", "@type": "Blog", name: "Vivek Chauhan’s blog", url: SITE + "/blog/", author },
};

export function postHead(m: { slug: string; title: string; description: string; date: string; updated?: string; tags: string[] }): PageHead {
  const path = `/blog/${m.slug}/`;
  return {
    title: `${m.title} | Vivek Chauhan`,
    description: m.description,
    path,
    type: "article",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: m.title,
      description: m.description,
      datePublished: m.date,
      dateModified: m.updated ?? m.date,
      keywords: m.tags.join(", "),
      url: SITE + path,
      image: SITE + "/og.png",
      author,
    },
  };
}

export function usePageHead(head: PageHead) {
  useEffect(() => {
    const url = SITE + head.path;
    document.title = head.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", head.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    document.querySelector('meta[property="og:type"]')?.setAttribute("content", head.type);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", head.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", head.description);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", url);
  }, [head.title, head.description, head.path, head.type]);
}
