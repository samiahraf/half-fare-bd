// Offline cache: the card has to work on the bus with no data.
const CACHE = "half-fare-bd-v1";
const FILES = ["./", "index.html", "styles.css", "app.js", "fare.js", "manifest.webmanifest"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener("fetch", (e) => e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))));
