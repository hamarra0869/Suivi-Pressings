const CACHE = "dekrou-v10";
const ASSETS = ["./", "index.html", "app.js", "styles.css", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("dekrou-v") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Copie du téléphone d'abord : l'application s'ouvre aussitôt, même si le réseau est très lent.
// Une nouvelle version arrive quand CACHE change de numéro (à faire à chaque mise en ligne).
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((c) =>
      c.match(req.mode === "navigate" ? "index.html" : req, { ignoreSearch: true })
    ).then((hit) => hit || fetch(req))
  );
});
