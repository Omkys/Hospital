// Dev helper: verifies every local href/src/font URL and #anchor resolves.  node build/check-links.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const dir = "public";
if (!existsSync(dir)) {
  console.error("Run `npm run build` first.");
  process.exit(1);
}
const pages = readdirSync(dir).filter((f) => f.endsWith(".html"));
let bad = 0, n = 0;
for (const p of pages) {
  const h = readFileSync(join(dir, p), "utf8");
  for (const m of h.matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    const u = m[1];
    if (/^(https?:|tel:|mailto:|data:)/.test(u)) continue;
    n++;
    if (!existsSync(join(dir, u))) { bad++; console.log("MISSING", p, u); }
  }
  for (const m of h.matchAll(/href="([a-z]+\.html)#([\w-]+)"/g)) {
    if (!readFileSync(join(dir, m[1]), "utf8").includes(`id="${m[2]}"`)) { bad++; console.log("NO ANCHOR", m[1], m[2]); }
  }
}
const css = readFileSync(join(dir, "assets/css/style.css"), "utf8");
for (const m of css.matchAll(/url\("?([^")]+)"?\)/g)) {
  n++;
  if (!existsSync(join(dir, "assets/css", m[1]))) { bad++; console.log("MISSING font", m[1]); }
}
console.log(`Checked ${n} references across ${pages.length} pages: ${bad} problems`);
