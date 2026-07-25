import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const requiredSitemapUrls = [
  "https://calculatorapps.net/",
  "https://calculatorapps.net/basic",
  "https://calculatorapps.net/percentage-tip",
  "https://calculatorapps.net/currency-converter",
  "https://calculatorapps.net/loan-emi-calculator",
  "https://calculatorapps.net/bmi-calculator",
  "https://calculatorapps.net/unit-converter",
  "https://calculatorapps.net/sip-calculator",
  "https://calculatorapps.net/privacy",
  "https://calculatorapps.net/terms",
  "https://calculatorapps.net/contact",
  "https://calculatorapps.net/about",
  "https://calculatorapps.net/editorial-policy",
  "https://calculatorapps.net/guides/loan-emi",
  "https://calculatorapps.net/guides/bmi",
  "https://calculatorapps.net/guides/currency-exchange",
];

const requiredRedirects = new Map([
  ["/emi", "/loan-emi-calculator"],
  ["/sip", "/sip-calculator"],
  ["/currency", "/currency-converter"],
  ["/loan-emi", "/loan-emi-calculator"],
  ["/bmi", "/bmi-calculator"],
  ["/tip-calculator", "/percentage-tip"],
  ["/unit", "/unit-converter"],
  ["/gst", "/percentage-tip"],
  ["/calculator", "/"],
  ["/home", "/"],
  ["/loan-calculator", "/loan-emi-calculator"],
  ["/tip", "/percentage-tip"],
  ["/percentage-calculator", "/percentage-tip"],
  ["/bmi-calculator-online", "/bmi-calculator"],
  ["/currency-converter-online", "/currency-converter"],
  ["/unit-converter-online", "/unit-converter"],
  ["/sip-calculator-online", "/sip-calculator"],
]);

const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const fail = (message) => {
  console.error(`Indexing config check failed: ${message}`);
  process.exitCode = 1;
};

const checkedFiles = [
  "public/_redirects",
  "public/_headers",
  "functions/_middleware.js",
  "public/robots.txt",
  "public/service-worker.js",
  "public/sitemap.xml",
  "scripts/prerender.mjs",
  "src/App.tsx",
  "src/entry-server.tsx",
  "src/main.tsx",
  "src/pages/Index.tsx",
  "src/pages/BmiPage.tsx",
  "src/pages/CurrencyConverterPage.tsx",
  "src/pages/LoanEmiPage.tsx",
];

for (const file of checkedFiles) {
  const content = read(file);
  if (/<<<<<<<|=======|>>>>>>>/.test(content)) {
    fail(`${file} still contains merge-conflict markers.`);
  }
}

const sitemap = read("public/sitemap.xml");
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const urlBlocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);
const duplicates = locs.filter((url, index) => locs.indexOf(url) !== index);
if (duplicates.length > 0) {
  fail(`public/sitemap.xml contains duplicate URLs: ${[...new Set(duplicates)].join(", ")}`);
}

for (const block of urlBlocks) {
  const loc = block.match(/<loc>(.*?)<\/loc>/)?.[1] || "unknown URL";
  const lastmodCount = [...block.matchAll(/<lastmod>/g)].length;
  if (lastmodCount !== 1) {
    fail(`public/sitemap.xml must include exactly one <lastmod> for ${loc}.`);
  }
}

for (const url of locs) {
  if (!url.startsWith("https://calculatorapps.net")) {
    fail(`public/sitemap.xml includes a non-canonical URL: ${url}`);
  }
  const pathname = new URL(url).pathname;
  if (pathname !== "/" && pathname.endsWith("/")) {
    fail(`public/sitemap.xml must use the extensionless non-slash URL: ${url}`);
  }
}

for (const url of requiredSitemapUrls) {
  if (!locs.includes(url)) {
    fail(`public/sitemap.xml is missing ${url}`);
  }
}

const middleware = read("functions/_middleware.js");
if (!middleware.includes("calculatorapps.net") || !middleware.includes("Response.redirect")) {
  fail("functions/_middleware.js must enforce the canonical HTTPS host with a redirect.");
}

for (const url of requiredSitemapUrls) {
  const pathname = new URL(url).pathname;
  if (!middleware.includes(`"${pathname}"`)) {
    fail(`functions/_middleware.js is missing initial HTML metadata for ${pathname}.`);
  }
}

const robots = read("public/robots.txt");
if (!robots.includes("Sitemap: https://calculatorapps.net/sitemap.xml")) {
  fail("public/robots.txt must point to the canonical sitemap.");
}
if (/^Host:/m.test(robots)) {
  fail("public/robots.txt should not include a Host directive.");
}

const redirects = read("public/_redirects")
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"));

if (redirects.includes("/* /index.html 200")) {
  fail(
    "public/_redirects must not rewrite canonical routes to the empty SPA shell; production routes are prerendered.",
  );
}

for (const [from, to] of requiredRedirects.entries()) {
  const expected = `${from} ${to} 301`;
  if (!redirects.includes(expected)) {
    fail(`public/_redirects is missing legacy redirect: ${expected}`);
  }
}

const packageJson = JSON.parse(read("package.json"));
const buildScript = packageJson.scripts?.build || "";
if (!buildScript.includes("build:ssr") || !buildScript.includes("prerender")) {
  fail("package.json build must generate SSR output and prerender canonical routes.");
}

const entryServer = read("src/entry-server.tsx");
if (!entryServer.includes("renderToString") || !entryServer.includes("StaticRouter")) {
  fail("src/entry-server.tsx must render route content on the server.");
}

const clientEntry = read("src/main.tsx");
if (!clientEntry.includes("hydrateRoot")) {
  fail("src/main.tsx must hydrate prerendered route content.");
}
if (!clientEntry.includes("data-app-hydrated")) {
  fail("src/main.tsx must expose the hydration-ready marker used by smoke tests.");
}

const prerender = read("scripts/prerender.mjs");
if (!prerender.includes('`${pathname.slice(1)}.html`')) {
  fail(
    "scripts/prerender.mjs must emit flat route.html files for Cloudflare extensionless URLs.",
  );
}
if (prerender.includes('path.join(outputDirectory, "index.html")')) {
  fail(
    "scripts/prerender.mjs must not emit route/index.html files that force trailing slashes.",
  );
}

const serviceWorker = read("public/service-worker.js");
if (/addEventListener\(\s*["']fetch["']/.test(serviceWorker)) {
  fail(
    "public/service-worker.js must not override Cloudflare Pages asset caching.",
  );
}
if (!serviceWorker.includes("LEGACY_CACHE_PREFIXES")) {
  fail("public/service-worker.js must remove caches created by older releases.");
}

const htmlTemplate = read("index.html");
if (
  !htmlTemplate.includes("/service-worker.js?v=2") ||
  !htmlTemplate.includes("updateViaCache: 'none'")
) {
  fail("index.html must request the cache-cleanup service worker without HTTP caching.");
}

const headers = read("public/_headers");
if (
  !headers.includes("/service-worker.js") ||
  !headers.includes("Cache-Control: no-cache, no-store, must-revalidate")
) {
  fail("public/_headers must prevent HTTP caching of the service-worker update.");
}

const homepage = read("src/pages/Index.tsx");
if (/useful for Google|helps both users and search engines/i.test(homepage)) {
  fail("src/pages/Index.tsx must use people-first rather than search-engine-directed copy.");
}

if (process.exitCode) {
  process.exit(process.exitCode);
}

console.log("Indexing config looks good.");
