// Crossover's service worker: lets Chrome install the app and shows trade alerts.
// It caches nothing: your numbers always come live from the Crossover script.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function () {});

self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Crossover", {
    body: d.body || "New trade alert. Open Crossover for the orders.",
    tag: d.tag || "crossover",
    renotify: true,
    icon: "icon-192-v2.png",
    badge: "badge-96.png",
    data: { url: "./" }
  }));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ("focus" in list[i]) return list[i].focus(); }
    return self.clients.openWindow("./");
  }));
});
