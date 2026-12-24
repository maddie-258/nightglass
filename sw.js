// Offline support. App files are fetched fresh whenever there's a connection, so updates
// published to the site show up on the next launch; the saved copy is used only offline.
const CACHE = "nightglass-v6";
const SHELL = ["./", "index.html", "manifest.json", "icons/star.svg", "fields.bin", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; };
  if (url.origin === location.origin) {
    // Network first: always try for the newest version, fall back to the saved one offline.
    e.respondWith(fetch(e.request, { cache: "no-cache" }).then(save).catch(() => caches.match(e.request).then(hit => hit || caches.match("index.html"))));
  } else if (url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    // Fonts never change: saved copy first.
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(save)));
  }
});
