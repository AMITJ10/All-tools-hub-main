# CalculatorApps

CalculatorApps is a mobile-friendly collection of free calculators and
educational guides for everyday arithmetic, percentages, currency reference
rates, loan EMI, adult BMI, unit conversion, and SIP planning.

## Why the production build is prerendered

The calculators remain interactive React components, but every canonical route
is rendered to its own HTML file during `npm run build`. Crawlers and users
therefore receive the page title, description, navigation, calculator controls,
explanations, examples, FAQs, sources, and disclaimers without first having to
execute JavaScript. React hydrates that HTML in the browser.

The build reads canonical routes from `public/sitemap.xml` and emits each
non-home route as a flat HTML file. Cloudflare Pages therefore serves
extensionless canonical URLs such as `/basic` directly, without adding a
trailing slash. The build fails when an expected route is missing or falls
below this project's route-specific content quality floor.

## Local commands

```bash
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run check:indexing
npm run build
npm run preview
```

The production output is written to `dist/`. Formula tests cover BMI,
Mifflin-St Jeor BMR, loan EMI, SIP future value, required SIP, and zero-rate
edge cases. Browser smoke tests verify hydration, consent controls, calculator
interaction, canonical routing, and mobile overflow.

## Deployment and review

Cloudflare Pages should use `npm run build` and publish `dist/`. Legacy aliases
are permanent redirects in `public/_redirects`; canonical routes are real
prerendered files and must not be rewritten to an empty SPA shell.

See [README_DEPLOY_WEB.md](README_DEPLOY_WEB.md) for Search Console, AdSense,
`ads.txt`, consent, and post-deployment verification steps.
