import { readFileSync } from "node:fs";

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
];

const failed = checks.filter(([, ok]) => !ok);
if (failed.length) fail(failed.map(([n]) => n).join(", "));
console.log(`check ok (${checks.length} assertions)`);

function fail(msg) {
  console.error(`check FAILED: ${msg}`);
  process.exit(1);
}
