// Crossover's service worker: lets Chrome install the app and shows trade alerts.
// It caches nothing: your numbers always come live from the Crossover script.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
// An empty fetch handler: it caches nothing, but some browsers only offer "Install app" when a service worker
// handles fetches, so keep it.
self.addEventListener("fetch", function () {});

// Only a path on this site may be opened from an alert (never another site).
function safeUrl(u) {
  try {
    var x = new URL(u || "./", self.registration.scope);
    return x.origin === self.location.origin ? x.href : self.registration.scope;
  } catch (err) { return self.registration.scope; }
}

self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Crossover", {
    body: d.body || "New trade alert. Open Crossover for the orders.",
    tag: d.tag || "crossover",
    renotify: true,
    icon: "icon-192-v2.png",
    badge: "badge-96.png",
    data: { url: safeUrl(d.url) }
  }));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = safeUrl(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ("focus" in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});

// The browser replaced this device's alert subscription (it can expire or be refreshed). Make a new one with the
// same key if the browser allows it here, then tell any open Crossover window, which saves it to the sheet.
// With no window open, the next time Crossover opens it saves the current subscription anyway.
self.addEventListener("pushsubscriptionchange", function (e) {
  var opts = e.oldSubscription && e.oldSubscription.options;
  var renew = opts && opts.applicationServerKey
    ? self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: opts.applicationServerKey })
        .catch(function () { return null; })
    : Promise.resolve(null);
  e.waitUntil(renew.then(function () {
    return self.clients.matchAll({ type: "window", includeUncontrolled: true });
  }).then(function (list) {
    list.forEach(function (c) { c.postMessage({ crossover: "sub-changed" }); });
  }));
});
