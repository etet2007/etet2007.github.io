// Retire the service worker installed by the old Jekyll site.
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await Promise.all([
      caches.delete("main-precache-then-runtime"),
      caches.delete("main-precache-v1"),
      caches.delete("main-runtime"),
    ]);
    await self.registration.unregister();
  })());
});
