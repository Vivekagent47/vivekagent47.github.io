import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const { render } = await import(pathToFileURL(resolve("dist-ssr/entry-server.js")).href);
const template = readFileSync("dist/index.html", "utf8");
if (!template.includes("<!--app-->")) throw new Error("dist/index.html is missing the <!--app--> marker");
const html = await render();
// replacer function: a string replacement would interpret `$&`, `$1` etc. in the HTML
writeFileSync("dist/index.html", template.replace("<!--app-->", () => html));
rmSync("dist-ssr", { recursive: true, force: true });
