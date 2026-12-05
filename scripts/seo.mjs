// Run once your site address is known:  SITE_URL=https://example.com npm run seo
// Adds canonical, og:url, og:image and twitter:image to every page, and writes
// sitemap.xml and robots.txt. Safe to run again: it replaces its own block.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";

const raw = process.env.SITE_URL;
if (!raw) {
  console.error(
    "Set SITE_URL first, for example: SITE_URL=https://example.com npm run seo",
  );
  process.exit(1);
}
const base = raw.replace(/\/+$/, "");
const pages = readdirSync(".").filter((f) => f.endsWith(".html"));
const START = "<!-- seo:start -->";
const END = "<!-- seo:end -->";

for (const file of pages) {
  const html = readFileSync(file, "utf8");
  const url = file === "index.html" ? `${base}/` : `${base}/${file}`;
  const block = [
    START,
    `  <link rel="canonical" href="${url}">`,
    `  <meta property="og:url" content="${url}">`,
    `  <meta property="og:image" content="${base}/public/og-image.jpg">`,
    `  <meta name="twitter:image" content="${base}/public/og-image.jpg">`,
    `  ${END}`,
  ].join("\n");
  const re = new RegExp(`${START}[\\s\\S]*?${END}`);
  const next = re.test(html)
    ? html.replace(re, block)
    : html.replace("</head>", `  ${block}\n</head>`);
  writeFileSync(file, next);
}

const listed = pages.filter((f) => f !== "404.html");
const urls = listed
  .map((f) => {
    const loc = f === "index.html" ? `${base}/` : `${base}/${f}`;
    const lastmod = statSync(f).mtime.toISOString().slice(0, 10);
    return `  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`;
  })
  .join("\n");
writeFileSync(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
writeFileSync(
  "robots.txt",
  `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
);
console.log(
  `Updated ${pages.length} pages, sitemap.xml and robots.txt for ${base}`,
);
