self.addEventListener("install", event => {
  event.waitUntil(
    caches.open("memoria-animal-cache").then(cache => {
      return cache.addAll([
        "/",
        "/index.html",
        "/jogo.html",
        "/style.css",
        "/login.js",
        "/app.js",
        "/manifest.json"
      ]);
    })
  );
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});