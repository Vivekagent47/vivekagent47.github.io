// Blog index, post page and 404, shared by the prerender and the client router.
import { Link } from "@tanstack/react-router";
import type { ComponentType, ReactNode } from "react";
import Mark from "./Mark";
import { formatDate, posts, type PostMeta } from "./blog";
import { profile } from "./content";
import { blogHead, postHead, usePageHead } from "./seo";

const ext = { rel: "noopener noreferrer" };

function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="blog">
        <header className="blog-top">
          <Link to="/" className="home-link">
            <Mark />
            <span>{profile.name}</span>
          </Link>
          <Link to="/blog/">Blog</Link>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="muted">
          <Link to="/">{profile.name}</Link> · <a href={profile.emailHref}>Email</a> ·{" "}
          <a href={profile.linkedin} {...ext}>LinkedIn</a> · <a href={profile.github} {...ext}>GitHub</a>
        </footer>
      </div>
    </>
  );
}

export function PostList({ items }: { items: PostMeta[] }) {
  return (
    <ul className="post-list">
      {items.map((p) => (
        <li key={p.slug}>
          <Link to="/blog/$slug/" params={{ slug: p.slug }}>
            {p.title}
          </Link>
          <p className="post-meta">
            <time dateTime={p.date}>{formatDate(p.date)}</time> · {p.readTime}
          </p>
          <p className="muted">{p.description}</p>
        </li>
      ))}
    </ul>
  );
}

export function BlogIndex() {
  usePageHead(blogHead);
  return (
    <Shell>
      <h1>Blog</h1>
      <p className="muted lede">Notes on databases, backend engineering and working with AI.</p>
      <PostList items={posts} />
    </Shell>
  );
}

export function PostPage({ meta, Body }: { meta: PostMeta; Body: ComponentType }) {
  usePageHead(postHead(meta));
  return (
    <Shell>
      <article>
        <header className="post-head">
          <h1>{meta.title}</h1>
          <p className="post-meta">
            <time dateTime={meta.date}>{formatDate(meta.date)}</time> · {meta.readTime}
            {meta.updated && (
              <>
                {" "}· updated <time dateTime={meta.updated}>{formatDate(meta.updated)}</time>
              </>
            )}
          </p>
        </header>
        <div className="prose">
          <Body />
        </div>
      </article>
      <p className="post-end">
        <Link to="/blog/">← All posts</Link>
      </p>
    </Shell>
  );
}

export function NotFound() {
  usePageHead({ title: "Page not found | Vivek Chauhan", description: "This page does not exist.", path: "/404", type: "website" });
  return (
    <Shell>
      <h1>Page not found</h1>
      <p className="muted lede">
        That page doesn’t exist. Try the <Link to="/">homepage</Link> or the <Link to="/blog/">blog</Link>.
      </p>
    </Shell>
  );
}
