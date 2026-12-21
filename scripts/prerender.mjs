import { readFile, writeFile } from "node:fs/promises";
import { build } from "vite";

process.env.NODE_ENV = "production";
await build({
  build: {
    ssr: "src/prerender.tsx",
    outDir: "node_modules/.prerender",
    copyPublicDir: false,
    rolldownOptions: { output: { entryFileNames: "[name].mjs" } },
  },
  ssr: { noExternal: ["styled-components"] },
});

const { pages, origin, render } = await import("../node_modules/.prerender/prerender.mjs");
const template = await readFile("dist/index.html", "utf8");
const root = '<div id="root"></div>';
if (!template.includes(root) || !template.includes("</head>")) {
  throw new Error("Expected an HTML head and an empty React root in dist/index.html");
}

for (const { path } of pages) {
  const { head, body } = render(path);
  const html = template
    .replace("</head>", () => head + "</head>")
    .replace(root, () => body);
  const file = path === "/" ? "index" : path.slice(1);
  await writeFile(`dist/${file}.html`, html);
}

const urls = pages.map(({ path }) => `  <url><loc>${origin}${path}</loc></url>`);
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`);
await writeFile("dist/robots.txt", `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`);
