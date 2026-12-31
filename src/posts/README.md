# Blog posts

Each post is a folder `src/posts/<slug>/` with two files:

- `meta.ts` — title, date, description… (small; used by the blog list and homepage)
- `Post.tsx` — the hand-written page body (loaded only when the post is opened)

```ts
// src/posts/my-post/meta.ts
import type { PostMeta } from "../../blog";

export const meta: PostMeta = {
  slug: "my-post",              // must match the folder name
  title: "My post",
  description: "One or two sentences for the list, search results and social cards.",
  date: "2027-01-10",           // YYYY-MM-DD
  // updated: "2027-02-01",
  readTime: "6 min read",
  tags: ["PostgreSQL"],
};
```

```tsx
// src/posts/my-post/Post.tsx
import { Callout } from "../../Callout"; // optional

export default function Post() {
  return (
    <>
      <p>Intro…</p>
      <h2>Section</h2>
      <pre><code>{`code here`}</code></pre>
    </>
  );
}
```

The title is rendered as the page `<h1>` by `PostPage`, so start the body with `<h2>`.
Adding the folder is enough for the blog list, homepage Writing section, route and prerender.
Also add the URL to `public/sitemap.xml` — `npm run check` fails if a post is missing there.
