# CalculatorApps deployment and review notes

The project includes:

- `public/manifest.webmanifest` for install metadata.
- A cache-cleanup service worker that removes caches from older releases while
  leaving asset caching to Cloudflare Pages.
- `public/_headers` for static security headers.
- `public/_redirects` for permanent legacy-path redirects.
- `public/robots.txt`, `public/sitemap.xml`, and route metadata for discovery.
- Build-time prerendering for every canonical route in the sitemap.
- `public/ads.txt` and the AdSense ownership snippet.

## Production build

Use:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run check:indexing
npm run build
npx playwright install chromium
npm run test:e2e
```

Publish the `dist/` directory. The build creates a flat `.html` file for every
non-home canonical route, plus `index.html` and `404.html`. For example,
`dist/basic.html` is served by Cloudflare Pages at `/basic`. The build fails
when a route is missing or does not meet the project's content-quality floor.

## Cloudflare Pages

Use `npm run build` as the build command and `dist` as the output directory.
Canonical routes are emitted as flat `route.html` files so Cloudflare Pages
serves the extensionless URL without a trailing slash. Do not add a catch-all
rewrite to `/index.html`, because that would replace the crawler-readable route
HTML with the development shell.

The service worker deliberately has no `fetch` handler. Cloudflare recommends
using its deployment-aware asset cache instead of a custom cache layer. The
worker only deletes legacy `onecalc-cache-*` and `calculatorapps-cache-*`
caches that could otherwise retain an obsolete JavaScript bundle.

Configure these edge rules:

1. Enable **Always Use HTTPS**, or redirect `http://calculatorapps.net/*` to
   `https://calculatorapps.net/$1`.
2. Add `www.calculatorapps.net` as a proxied Pages custom domain or DNS record,
   then redirect `www.calculatorapps.net/*` to
   `https://calculatorapps.net/$1`. The redirect cannot work until the hostname
   resolves.
3. Keep preview `*.pages.dev` URLs out of indexing or redirect them to the
   matching canonical production path.
4. Keep `public/_redirects` for the listed legacy paths only.
5. Verify `/basic` returns `200` directly and `/basic/` redirects to `/basic`.

`functions/_middleware.js` remains a Cloudflare Pages safety net for canonical
host redirects and initial route metadata.

## Search Console

### Page with redirect

`http://calculatorapps.net/` appearing as **Page with redirect** is expected.
Only `https://calculatorapps.net/` should be indexed. Do not request indexing
or validation for the HTTP source URL.

### Crawled - currently not indexed

After deployment:

1. Resubmit `https://calculatorapps.net/sitemap.xml`.
2. Inspect the canonical HTTPS URL, not an alias.
3. Confirm **View crawled page** contains the route's real headings,
   calculator controls, explanations, examples, and FAQs.
4. Confirm the inspected URL and declared canonical match exactly, including
   trailing-slash behavior.
5. Request indexing for the important canonical pages shown in the report.
6. Start validation only after Google has crawled the new deployment.

### Soft 404 and 5xx

Unknown paths receive `404.html` with `noindex`. Legacy aliases return a
permanent redirect. If Search Console shows an old soft-404 or 5xx sample,
confirm the current live response first, then start validation.

## AdSense

1. Confirm `https://calculatorapps.net/ads.txt` returns `200`, `text/plain`,
   and the exact publisher line shown in the AdSense account.
2. Confirm the homepage source contains
   `ca-pub-4776566266377633`.
3. In AdSense **Privacy & messaging**, publish a Google-certified consent
   message for the EEA, UK, and Switzerland. The site defaults Google storage
   consent to denied and provides basic accept/reject controls, but regional
   certification is managed in AdSense.
4. Exclude `/404`, `/about`, `/contact`, `/editorial-policy`, `/privacy`, and
   `/terms` from Auto ads. Their direct prerendered HTML omits the AdSense
   script; the AdSense page exclusion also covers client-side navigation.
5. Keep the site in the AdSense Sites list. After the deployment is stable,
   click **Check for updates** for `ads.txt`, then **Request review** once.
6. Run the browser smoke tests and a mobile PageSpeed Insights check against
   the deployed production URL before requesting review.

AdSense approval is a Google review decision. A technically correct site and
policy-ready content improve review readiness but do not guarantee approval.
