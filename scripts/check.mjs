import { existsSync, readFileSync } from "node:fs";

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
    "Available from mid-January 2027",
    "15 January 2027",
    "linkedin.com/in/itsvivekchauhan",
    "github.com/vivekagent47/dstream",
    "github.com/vivekagent47/batwara",
    "/resume.pdf",
    'class="skip-link"',
  ].map((s) => [s, root.includes(s)]),
  ["no <img", !root.includes("<img")],
  ["no Instagram", !root.includes("instagram.com")],
  ["no Typer", !root.includes("Typer")],
  ['canonical https://vivekchauhan.dev/', html.includes('<link rel="canonical" href="https://vivekchauhan.dev/"')],
  ["og:image", html.includes('property="og:image" content="https://vivekchauhan.dev/og.png"')],
  ["twitter:card", html.includes('name="twitter:card" content="summary_large_image"')],
  ["JSON-LD Person", /<script type="application\/ld\+json">[\s\S]*"@type":\s*"Person"/.test(html)],
  ...["og.png", "robots.txt", "sitemap.xml", "favicon.svg", "apple-touch-icon.png"].map((f) => [`dist/${f} exists`, existsSync(`dist/${f}`)]),
];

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
