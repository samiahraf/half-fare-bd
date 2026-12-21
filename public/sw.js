const key = "half-fare-bd-1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(key)
      .then((c) => c.addAll(["./", "./bus.webp"]))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  const id = r.mode === "navigate" ? new URL("./", self.location.href).href : r;
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(key).then((c) => c.put(id, copy));
        }
        return res;
      })
      .catch(() => caches.match(id)),
  );
});
