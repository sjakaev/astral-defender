const CACHE_NAME = 'my-site-cache-v4';

const manifest = self.__WB_MANIFEST

const cacheEntries = []

manifest?.forEach(
  (entry) => {
    const url = new URL(entry.url, self.location)
    cacheEntries.push(new Request(url.href))
    return url.href
  }
)

const isHashedAsset = url => new URL(url).pathname.includes('/assets/');

const fetchAndCache = request =>
  fetch(request).then(response => {
    if (response && response.status === 200 && response.type === 'basic') {
      const responseToCache = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, responseToCache));
    }

    return response;
  });

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log("Opened cache");
        return cache.addAll(cacheEntries);
      })
      .catch(err => {
        console.log(err);
        throw err;
      })
  );
});

self.addEventListener("fetch", event => {
  if (event.request.url.match( '^.*(/api/v2/).*$' )) {
    return false;
  }

  // Pages are fetched network-first so a new deploy is not masked by a stale cached HTML
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match(event.request, { ignoreSearch: true })
          .then(response => response || caches.match(new URL('index.html', self.location).href))
      )
    );
    return;
  }

  if (event.request.method !== 'GET') {
    return;
  }

  // Files in /assets/ have a content hash in their name and never change.
  // Other files keep their name across deploys: the cached copy is served at once
  // and refreshed in the background, so the next visit gets the new version
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached && isHashedAsset(event.request.url)) {
        return cached;
      }

      const network = fetchAndCache(event.request);
      if (cached) {
        event.waitUntil(network.catch(() => undefined));
        return cached;
      }

      return network;
    })
  );
});

self.addEventListener("activate", event => {
  console.log("activate");
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => caches.delete(name))
      )
    }).then(() => self.clients.claim())
  );
});
