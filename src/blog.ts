// Blog registry. Each post is a folder src/posts/<slug>/ with meta.ts (metadata, in the main
// bundle for lists) and Post.tsx (the hand-written page, loaded per route). See src/posts/README.md.
import type { ComponentType } from "react";

export type PostMeta = {
  slug: string; // must match the folder name
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  updated?: string; // YYYY-MM-DD
  readTime: string;
  tags: string[];
};

const metas = import.meta.glob<PostMeta>("./posts/*/meta.ts", { eager: true, import: "meta" });
const bodies = import.meta.glob<{ default: ComponentType }>("./posts/*/Post.tsx");

export const posts: PostMeta[] = Object.values(metas).sort((a, b) => b.date.localeCompare(a.date));

export function findPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}

export async function loadPostBody(slug: string) {
  const load = bodies[`./posts/${slug}/Post.tsx`];
  return load ? (await load()).default : undefined;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-04-16" -> "16 Apr 2026" (no Intl, so server and client always agree)
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
