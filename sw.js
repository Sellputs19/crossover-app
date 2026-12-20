// Minimal service worker so Chrome treats Crossover as an installable app.
// It caches nothing: your numbers always come live from the Crossover script.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function () {});
