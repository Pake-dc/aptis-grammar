const CACHE = 'aptis-shell-v4';
const HTML_TIMEOUT_MS = 1500;

const save = async (request, response) => {
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
};

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const shell = await fetch('./');
    if (!shell.ok) throw new Error('Cannot install app shell');
    await cache.put('./', shell.clone());
    await cache.put('./index.html', shell.clone());
    const html = await shell.text();
    const assets = [...html.matchAll(/(?:src|href)=["'](\.\/assets\/[^"']+\.(?:js|css))["']/g)]
      .map((match) => match[1]);
    // The cached HTML must always have its matching hashed JS/CSS available offline.
    await cache.addAll(assets);
    await Promise.all(['./manifest.webmanifest', './icon-180.png']
      .map((url) => cache.add(url).catch(() => {})));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Stream audio and byte-range responses directly; they are too large for Cache Storage.
  if (request.headers.has('range') || /\.(?:m4a|mp3|wav|ogg)$/i.test(url.pathname)) return;

  const isAsset = /\/assets\/[^/]+-[\w-]{8}\.(?:js|css)$/.test(url.pathname);
  const isJson = /\/data\/[^/]+\.json$/.test(url.pathname);
  const isHtml = request.mode === 'navigate' || /\/(?:index\.html)?$/.test(url.pathname);

  if (isAsset) {
    event.respondWith((async () => {
      // Vite's responses vary by Origin. Parser-loaded crossorigin modules send
      // an Origin header, while install-time cache.add() does not.
      const cached = await caches.match(request, { ignoreVary: true });
      if (cached) return cached;
      const response = await fetch(request);
      event.waitUntil(save(request, response.clone()));
      return response;
    })());
    return;
  }

  if (isJson) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      const network = fetch(request).then((response) => save(request, response));
      if (cached) {
        event.waitUntil(network.catch(() => {}));
        return cached;
      }
      return network;
    })());
    return;
  }

  if (isHtml) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      const network = fetch(request).then((response) => save(request, response));
      if (!cached) return network;
      let timer;
      const fast = await Promise.race([
        network.then((response) => response.ok ? response : null).catch(() => null),
        new Promise((resolve) => { timer = setTimeout(() => resolve(null), HTML_TIMEOUT_MS); }),
      ]);
      clearTimeout(timer);
      if (fast) return fast;
      event.waitUntil(network.catch(() => {}));
      return cached;
    })());
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => save(request, response))
      .catch(() => caches.match(request))
  );
});
