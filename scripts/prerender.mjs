import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const distDirectory = path.join(root, "dist");
const templatePath = path.join(distDirectory, "index.html");
const sitemapPath = path.join(root, "public", "sitemap.xml");
const serverEntryPath = path.join(root, "dist-ssr", "entry-server.js");

const template = fs.readFileSync(templatePath, "utf8");
const sitemap = fs.readFileSync(sitemapPath, "utf8");
const canonicalUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (match) => match[1],
);
const { render } = await import(pathToFileURL(serverEntryPath).href);
const adExcludedPaths = new Set([
  "/404",
  "/about",
  "/contact",
  "/editorial-policy",
  "/privacy",
  "/terms",
]);
const minimumRenderedWords = new Map([
  ["/", 500],
  ["/basic", 350],
  ["/percentage-tip", 350],
  ["/currency-converter", 350],
  ["/loan-emi-calculator", 350],
  ["/bmi-calculator", 350],
  ["/unit-converter", 350],
  ["/sip-calculator", 350],
  ["/guides/loan-emi", 300],
  ["/guides/bmi", 300],
  ["/guides/currency-exchange", 300],
  ["/privacy", 300],
  ["/terms", 300],
  ["/contact", 200],
  ["/about", 300],
  ["/editorial-policy", 300],
]);

const extractAttribute = (markup, name) =>
  markup.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? "";

const buildDocument = (pathname, rendered) => {
  const title =
    rendered.head.title.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ??
    "CalculatorApps";
  const description = extractAttribute(rendered.head.meta, "content");
  const canonical = extractAttribute(rendered.head.link, "href");
  const headMarkup = [
    rendered.head.meta,
    rendered.head.link,
    rendered.head.script,
  ]
    .filter(Boolean)
    .join("\n");

  let document = template
    .replace(/<title>[\s\S]*?<\/title>/, rendered.head.title)
    .replace(/\s*<meta name="description"[^>]*>/, "")
    .replace(/\s*<link rel="canonical"[^>]*>/, "")
    .replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${description}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*" \/>/,
      `<meta property="og:url" content="${canonical}" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${title}" />`,
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${description}" />`,
    )
    .replace("</head>", `${headMarkup}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${rendered.html}</div>`);

  if (adExcludedPaths.has(pathname)) {
    document = document.replace(
      /\s*<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-4776566266377633" crossorigin="anonymous"><\/script>/,
      "",
    );
  }

  if (!document.includes(rendered.html)) {
    throw new Error(`Failed to inject rendered HTML for ${pathname}.`);
  }

  return document;
};

const getWordCount = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

for (const canonicalUrl of canonicalUrls) {
  const pathname = new URL(canonicalUrl).pathname;
  const rendered = render(pathname);
  const wordCount = getWordCount(rendered.html);
  const minimum = minimumRenderedWords.get(pathname) ?? 200;
  if (wordCount < minimum) {
    throw new Error(
      `${pathname} rendered ${wordCount} words; the project quality floor is ${minimum}.`,
    );
  }
  const document = buildDocument(pathname, rendered);
  const relativeDirectory = pathname === "/" ? "" : pathname.slice(1);
  const outputDirectory = path.join(distDirectory, relativeDirectory);
  const outputPath = path.join(outputDirectory, "index.html");

  fs.mkdirSync(outputDirectory, { recursive: true });
  fs.writeFileSync(outputPath, document);
  console.log(`${pathname} -> ${wordCount} rendered words`);
}

const notFound = render("/404");
const notFoundDocument = buildDocument("/404", notFound);
fs.writeFileSync(path.join(distDirectory, "404.html"), notFoundDocument);

console.log(`Prerendered ${canonicalUrls.length} canonical routes and a 404 page.`);
