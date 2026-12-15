// English Master offline support.
// - On install: saves the main pages (+ the JS/CSS they need) and an offline page.
// - Pages: network first (always fresh when online), saved copy when offline or the network is very slow.
// - Static files, icons, PDFs: saved copy first (their names change when they change).
// Bump VERSION to force every installed app to re-download everything.
const VERSION = "v5";
const PAGES = "em-pages-" + VERSION;
const STATIC = "em-static-" + VERSION;
const OFFLINE_URL = "/offline.html";

const CORE_PAGES = [
  "/",
  "/grammar",
  "/grammar/be",
  "/grammar/verbs",
  "/grammar/either",
  "/grammar/neither",
  "/grammar/if",
  "/grammar/would",
  "/grammar/used-to",
  "/grammar/idioms",
  "/grammar/phrases",
  "/books",
  "/books/flight",
  ...Array.from({ length: 10 }, (_, i) => `/books/${i + 1}`),
  "/videos",
  "/shadowing",
  "/grammar/print/all",
];
const CORE_FILES = [OFFLINE_URL, "/manifest.webmanifest", "/icons/192", "/icons/512", "/apple-icon"];

const ok = (res) => res && res.ok && res.type === "basic";

async function precache() {
  const pages = await caches.open(PAGES);
  const stat = await caches.open(STATIC);
  await stat.addAll(CORE_FILES).catch(() => {});
  const assets = new Set();
  await Promise.all(
    CORE_PAGES.map(async (url) => {
      try {
        const res = await fetch(url, { cache: "no-cache" });
        if (!ok(res)) return;
        const html = await res.clone().text();
        await pages.put(url, res);
        for (const m of html.matchAll(/\/_next\/static\/[^"'\s\\)]+/g)) assets.add(m[0]);
      } catch {}
    }),
  );
  // the JS/CSS those pages need, so they work (not just show) offline
  await Promise.all(
    [...assets].map(async (url) => {
      if (await stat.match(url)) return;
      try {
        const res = await fetch(url);
        if (ok(res)) await stat.put(url, res);
      } catch {}
    }),
  );
}

self.addEventListener("install", (e) => {
  e.waitUntil(precache());
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const keep = [PAGES, STATIC];
      for (const k of await caches.keys()) if (!keep.includes(k)) await caches.delete(k);
      await self.clients.claim();
      for (const c of await self.clients.matchAll()) c.postMessage({ type: "offline-ready" });
    })(),
  );
});

// Network first; fall back to the saved copy if offline or no answer within `wait` ms.
async function networkFirst(req, cacheName, wait) {
  const cache = await caches.open(cacheName);
  const network = fetch(req).then((res) => {
    if (ok(res)) cache.put(req, res.clone()).catch(() => {});
    return res;
  });
  network.catch(() => {}); // may fail after we already answered from the saved copy
  const saved = () => cache.match(req, { ignoreSearch: req.mode === "navigate" });
  try {
    if (!wait) return await network;
    const timeout = new Promise((resolve) => setTimeout(resolve, wait));
    const first = await Promise.race([network, timeout]);
    if (first) return first;
    return (await saved()) || (await network);
  } catch {
    const hit = await saved();
    if (hit) return hit;
    throw new Error("offline");
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  // 206 = part of a file (PDF viewers ask for pieces); only whole files can be saved
  if (ok(res) && res.status === 200) cache.put(req, res.clone()).catch(() => {});
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Page loads
  if (req.mode === "navigate") {
    e.respondWith(
      networkFirst(req, PAGES, 4000).catch(async () => (await caches.match(OFFLINE_URL)) || Response.error()),
    );
    return;
  }

  // Video list: fresh when online, last saved list when offline
  if (url.pathname === "/api/videos") {
    e.respondWith(networkFirst(req, PAGES, 0).catch(() => Response.error()));
    return;
  }
  if (url.pathname.startsWith("/api/")) return;

  // Versioned build files, icons, PDFs
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/pdf/") ||
    url.pathname === "/apple-icon"
  ) {
    e.respondWith(cacheFirst(req));
  }
});
