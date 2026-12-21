import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const origin = "https://www.yutamorofuji.com";
const sitemap = await readFile("dist/sitemap.xml", "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const home = await readFile("dist/index.html", "utf8");
const links = [...home.matchAll(/<a [^>]*href="(\/[^"]*)"/g)].map((m) => origin + m[1]);
const titles = new Set();

assert.ok(urls.length > 1, "Expected the portfolio and its detail pages");
assert.equal(urls.length, new Set(urls).size, "Duplicate sitemap URLs");
assert.deepEqual(new Set(urls), new Set(links), "Homepage links must match sitemap");
assert.ok((await readFile("dist/robots.txt", "utf8")).includes(`Sitemap: ${origin}/sitemap.xml`));

for (const url of urls) {
  const { pathname } = new URL(url);
  assert.equal(url, origin + pathname);
  assert.ok(pathname === "/" || !pathname.endsWith("/"), url);
  const file = pathname === "/" ? "/index" : pathname;
  const html = await readFile(`dist${file}.html`, "utf8");
  const [head, body] = html.split("</head>");
  const canonical = [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.deepEqual(canonical.map((m) => m[1]), [url]);
  assert.ok(head.includes(`property="og:url" content="${url}"`), url);
  const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), `Missing or duplicate title for ${url}`);
  titles.add(title);
  assert.match(body, /<div id="root">\s*<\w/);
  assert.doesNotMatch(body, /404 Not Found/);
}
console.log(`Verified ${urls.length} prerendered pages and their canonical URLs.`);
