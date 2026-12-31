import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { pages } = await import(pathToFileURL(resolve("dist-ssr/entry-server.js")).href);
const template = readFileSync("dist/index.html", "utf8");
for (const marker of ["<!--app-->", "<!--page-head-->", "<!--/page-head-->"])
  if (!template.includes(marker)) throw new Error(`dist/index.html is missing the ${marker} marker`);

// replacer functions: a string replacement would interpret `$&`, `$1` etc. in the HTML
for (const page of await pages()) {
  let html = template.replace("<!--app-->", () => page.html);
  if (page.head) html = html.replace(/<!--page-head-->[\s\S]*<!--\/page-head-->/, () => page.head);
  const file = `dist/${page.file}`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

rmSync("dist-ssr", { recursive: true, force: true });
