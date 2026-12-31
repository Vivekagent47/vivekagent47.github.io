import { existsSync, readdirSync, readFileSync } from "node:fs";

let html = "";
try {
  html = readFileSync("dist/index.html", "utf8");
} catch {
  fail("dist/index.html not found, run `npm run build` first");
}

const root = html.match(/<div id="root">([\s\S]*)<\/div>/)?.[1] ?? "";
const checks = [
  ["Vivek Chauhan inside #root", root.includes("Vivek Chauhan")],
  ['<html lang="en"', html.includes('<html lang="en"')],
  ["<main", html.includes("<main")],
  ["no user-scalable", !html.includes("user-scalable")],
  ["no phone number", !html.includes("8426848459")],
  ...[
    "Streamingo.ai",
    "Chatdaddy",
    "Console",
    "dstream",
    "Batwara",
    "Discount Cup",
    "Coviz",
    "Lusor Pinterest skill",
    "github.com/lusor-ai/lusor/pull/104",
    "reducing manual processing time by 40%",
    'href="mailto:vivekc0679@gmail.com"',
    "linkedin.com/in/itsvivekchauhan",
    "github.com/vivekagent47/dstream",
    "github.com/vivekagent47/batwara",
    "/resume.pdf",
    'class="skip-link"',
  ].map((s) => [s, root.includes(s)]),
  ["no <img", !root.includes("<img")],
  ["no Instagram", !root.includes("instagram.com")],
  ["no Typer", !root.includes("Typer")],
  ["no availability date", !root.includes("January 2027")],
  ['canonical https://vivekchauhan.dev/', html.includes('<link rel="canonical" href="https://vivekchauhan.dev/"')],
  ["og:image", html.includes('property="og:image" content="https://vivekchauhan.dev/og.png"')],
  ["twitter:card", html.includes('name="twitter:card" content="summary_large_image"')],
  ["JSON-LD Person", /<script type="application\/ld\+json">[\s\S]*"@type":\s*"Person"/.test(html)],
  ...["og.png", "robots.txt", "sitemap.xml", "favicon.svg", "apple-touch-icon.png"].map((f) => [`dist/${f} exists`, existsSync(`dist/${f}`)]),
];

// blog: every post is prerendered with its own head, listed on /blog/ and in the sitemap
const sitemap = existsSync("dist/sitemap.xml") ? readFileSync("dist/sitemap.xml", "utf8") : "";
const slugs = readdirSync("src/posts", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const blogIndex = existsSync("dist/blog/index.html") ? readFileSync("dist/blog/index.html", "utf8") : "";
checks.push(["dist/blog/index.html exists", !!blogIndex]);
checks.push(["blog index canonical", blogIndex.includes('<link rel="canonical" href="https://vivekchauhan.dev/blog/"')]);
checks.push(["dist/404.html exists", existsSync("dist/404.html")]);
checks.push(["homepage Writing section", root.includes('id="writing"')]);
checks.push(["sitemap has /blog/", sitemap.includes("<loc>https://vivekchauhan.dev/blog/</loc>")]);
for (const slug of slugs) {
  const path = `/blog/${slug}/`;
  const file = `dist${path}index.html`;
  const page = existsSync(file) ? readFileSync(file, "utf8") : "";
  checks.push(
    [`${path} prerendered`, !!page],
    [`${path} canonical`, page.includes(`<link rel="canonical" href="https://vivekchauhan.dev${path}"`)],
    [`${path} BlogPosting JSON-LD`, page.includes('"@type":"BlogPosting"')],
    [`${path} single h1`, (page.match(/<h1[\s>]/g) || []).length === 1],
    [`${path} body rendered`, page.includes('class="prose"') && page.length > 5000],
    [`${path} on /blog/`, blogIndex.includes(`href="${path}"`)],
    [`${path} in sitemap`, sitemap.includes(`<loc>https://vivekchauhan.dev${path}</loc>`)],
  );
}

// every external link carries rel="noopener noreferrer"
for (const [tag] of root.matchAll(/<a\b[^>]*href="https?:[^"]*"[^>]*>/g)) {
  if (!tag.includes('rel="noopener noreferrer"')) checks.push([`external link missing rel: ${tag}`, false]);
}

// icon-only links (no text once tags are stripped) need an aria-label
for (const [, attrs, inner] of root.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
  if (!inner.replace(/<[^>]*>/g, "").trim() && !/aria-label="[^"]+"/.test(attrs))
    checks.push([`icon-only link has aria-label: <a${attrs}>`, false]);
}

if (!existsSync("dist/resume.pdf"))
  checks.push(["dist/resume.pdf missing — add public/resume.pdf (phone-free copy)", false]);

const failed = checks.filter(([, ok]) => !ok);
if (failed.length) fail(failed.map(([n]) => n).join(", "));
console.log(`check ok (${checks.length} assertions)`);

function fail(msg) {
  console.error(`check FAILED: ${msg}`);
  process.exit(1);
}
