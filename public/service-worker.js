// CalculatorApps service worker.
// Cloudflare Pages owns asset caching. This worker only removes caches created
// by older releases so stale HTML or JavaScript cannot disable the calculators.
const LEGACY_CACHE_PREFIXES = ['onecalc-cache-', 'calculatorapps-cache-'];

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) =>
              LEGACY_CACHE_PREFIXES.some((prefix) => key.startsWith(prefix))
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});
