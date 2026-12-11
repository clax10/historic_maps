const SHELL_CACHE = 'hm-shell-v1';
const MAPS_CACHE = 'hm-maps-v1';
const FONTS_CACHE = 'hm-fonts-v1';
const MAX_TILE_ENTRIES = 250;

const SHELL_PATHS = [
  './',
  './manifest.webmanifest',
  './pwa.js',
  './favicon.ico',
  './favicon.svg',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './mexico-city/',
  './paris/',
  './london/',
  './sydney/',
  './melbourne/',
  './brisbane/',
  './canberra/',
  './mexico-city/openseadragon.min.js',
  './mexico-city/z/t_m1628.jpg',
  './paris/z/t_m1530.jpg',
  './london/z/t_m1572.jpg',
  './sydney/z/t_m1888.jpg',
  './melbourne/z/t_m1882.jpg',
  './brisbane/z/t_m1938.jpg',
  './canberra/z/t_m1912.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const urls = SHELL_PATHS.map((p) => new URL(p, self.registration.scope).href);
    await cache.addAll(urls);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL_CACHE, MAPS_CACHE, FONTS_CACHE]);
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (keep.has(k) ? null : caches.delete(k))));
    await self.clients.claim();
  })());
});

async function trimTileCache() {
  const cache = await caches.open(MAPS_CACHE);
  const reqs = await cache.keys();
  const tileReqs = reqs.filter((r) => new URL(r.url).pathname.includes('_files/'));
  const excess = tileReqs.length - MAX_TILE_ENTRIES;
  for (let i = 0; i < excess; i++) {
    await cache.delete(tileReqs[i]);
  }
}

async function handleFonts(request) {
  const cache = await caches.open(FONTS_CACHE);
  const cached = await cache.match(request);
  const fetchPromise = fetch(request).then((res) => {
    if (res && (res.ok || res.type === 'opaque')) {
      cache.put(request, res.clone());
    }
    return res;
  }).catch(() => cached);
  return cached || fetchPromise;
}

async function handleNavigation(request) {
  const url = new URL(request.url);
  const cleanUrl = url.origin + url.pathname;
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await fetch(request);
    if (res && res.status === 200) {
      await cache.put(cleanUrl, res.clone());
    }
    return res;
  } catch {
    const noIndexUrl = cleanUrl.replace(/\/index\.html$/, '/');
    return (
      (await cache.match(cleanUrl)) ||
      (await cache.match(noIndexUrl)) ||
      (await cache.match(request)) ||
      (await cache.match(self.registration.scope))
    );
  }
}

async function handleOpenSeadragon(request) {
  const url = new URL(request.url);
  const cleanUrl = url.origin + url.pathname;
  const cache = await caches.open(SHELL_CACHE);
  const canonicalUrl = new URL('./mexico-city/openseadragon.min.js', self.registration.scope).href;
  const cached = (await caches.match(cleanUrl)) || (await cache.match(canonicalUrl));
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok) {
    await cache.put(cleanUrl, res.clone());
  }
  return res;
}

async function handleMapMetaOrThumb(request) {
  const cache = await caches.open(MAPS_CACHE);
  const cached = (await cache.match(request)) || (await caches.match(request));
  const netPromise = fetch(request).then((res) => {
    if (res && res.ok) {
      cache.put(request, res.clone());
    }
    return res;
  }).catch(() => cached);
  return cached || netPromise;
}

async function handleTile(event) {
  const request = event.request;
  const cache = await caches.open(MAPS_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok) {
    await cache.put(request, res.clone());
    event.waitUntil(trimTileCache());
  }
  return res;
}

async function handleStatic(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok) {
    const cache = await caches.open(SHELL_CACHE);
    await cache.put(request, res.clone());
  }
  return res;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(handleFonts(req));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(handleNavigation(req));
    return;
  }

  if (url.pathname.endsWith('/openseadragon.min.js')) {
    event.respondWith(handleOpenSeadragon(req));
    return;
  }

  if (url.pathname.includes('_files/')) {
    event.respondWith(handleTile(event));
    return;
  }

  if (/\/z\/(?:[^/]+\.dzi|t_[^/]+\.jpg)$/.test(url.pathname)) {
    event.respondWith(handleMapMetaOrThumb(req));
    return;
  }

  event.respondWith(handleStatic(req));
});
