/* Strategi Carta Bogel (SCB) — CartaFX Terminal
 * Unified Offline-First Service Worker
 * Supports: Offline App Shell & IndexedDB/JSON precaching, Background Sync,
 * Periodic Background Sync, Web Push Notifications, Notification Click Routing,
 * and Windows Adaptive Card Widgets.
 */

const CACHE_VERSION = 'scb-cartafx-v2';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const DATA_CACHE = `${CACHE_VERSION}-data`;
const FONT_CACHE = `${CACHE_VERSION}-fonts`;

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/data/bukuScb.json',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/splash-scb.png',
  '/screenshots/scb-desktop.png',
  '/screenshots/scb-mobile.png',
  '/widgets/scb-widget-template.json',
  '/widgets/scb-widget-data.json',
];

async function refreshDataCaches() {
  const cache = await caches.open(DATA_CACHE);
  const targets = ['/data/bukuScb.json', '/widgets/scb-widget-data.json', '/manifest.json'];
  await Promise.allSettled(
    targets.map(async (url) => {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res && res.ok) {
        await cache.put(url, res.clone());
      }
    })
  );
}

async function broadcastToClients(message) {
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage(message);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const staticCache = await caches.open(STATIC_CACHE);
      const dataCache = await caches.open(DATA_CACHE);

      await Promise.allSettled(
        PRECACHE_URLS.map(async (url) => {
          try {
            const res = await fetch(url, { cache: 'no-cache' });
            if (res && res.ok) {
              if (url.endsWith('.json')) {
                await dataCache.put(url, res.clone());
              } else {
                await staticCache.put(url, res.clone());
              }
            }
          } catch {
            // Skip any transient precache failure so offline SW still installs
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => !k.startsWith(CACHE_VERSION))
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
      await broadcastToClients({ type: 'SCB_SW_UPDATED', version: CACHE_VERSION });
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Skip non-HTTP schemes (chrome-extension:, etc.)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never cache live backend API requests; return clean JSON offline notice if disconnected
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(req).catch(
        () =>
          new Response(
            JSON.stringify({
              offline: true,
              error: 'Mod luar talian aktif. Sambung internet untuk data pasaran masa nyata.',
            }),
            {
              status: 503,
              headers: { 'Content-Type': 'application/json' },
            }
          )
      )
    );
    return;
  }

  // Google Fonts: Cache-First so offline startup never stalls on external fonts
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res && res.ok) await cache.put(req, res.clone());
          return res;
        } catch {
          return new Response('', { status: 204 });
        }
      })
    );
    return;
  }

  // Only handle same-origin requests beyond Google Fonts
  if (url.origin !== self.location.origin) return;

  // Navigation requests (app launch / deep links / shortcuts): Network-First with offline shell fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkRes = await fetch(req);
          if (networkRes && networkRes.ok) {
            const cache = await caches.open(STATIC_CACHE);
            await cache.put('/index.html', networkRes.clone());
          }
          return networkRes;
        } catch {
          const cache = await caches.open(STATIC_CACHE);
          return (
            (await cache.match('/index.html')) ||
            (await cache.match('/')) ||
            new Response('<h1>Mod Luar Talian</h1><p>Sila buka semula setelah sambungan pulih.</p>', {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            })
          );
        }
      })()
    );
    return;
  }

  // JSON data & widget snapshots: Stale-While-Revalidate (instant offline reading)
  if (url.pathname.endsWith('.json')) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(url.pathname);
        const networkPromise = fetch(req)
          .then(async (res) => {
            if (res && res.ok) await cache.put(url.pathname, res.clone());
            return res;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        const net = await networkPromise;
        return net || new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } });
      })
    );
    return;
  }

  // NEVER intercept or cache Vite dev server modules, source files, or SW script itself
  if (
    url.pathname === '/sw.js' ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/node_modules/') ||
    /\.(tsx?|jsx|map)$/i.test(url.pathname) ||
    url.searchParams.has('t') ||
    url.searchParams.has('v') ||
    url.searchParams.has('import') ||
    url.searchParams.has('direct')
  ) {
    return;
  }

  // Immutable hashed production assets & static media/icons: Cache-First with background fill
  const isImmutableAsset =
    url.pathname.startsWith('/assets/') ||
    /\.(png|jpe?g|webp|svg|ico|woff2?|gif)$/i.test(url.pathname);

  if (isImmutableAsset) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res && res.ok) {
            await cache.put(req, res.clone());
          }
          return res;
        } catch {
          return new Response('', { status: 504 });
        }
      })
    );
    return;
  }

  // Other same-origin assets (unhashed JS/CSS): Network-First with cache fallback
  event.respondWith(
    caches.open(STATIC_CACHE).then(async (cache) => {
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          await cache.put(req, res.clone());
        }
        return res;
      } catch {
        const cached = await cache.match(req);
        return cached || new Response('', { status: 504 });
      }
    })
  );
});

// Background Sync API (retries offline data refresh when connection returns)
self.addEventListener('sync', (event) => {
  if (event.tag === 'scb-sync-queue') {
    event.waitUntil(
      (async () => {
        await refreshDataCaches();
        await broadcastToClients({ type: 'SCB_SYNC_COMPLETE', tag: event.tag, at: Date.now() });
      })()
    );
  }
});

// Periodic Background Sync API (keeps Buku SCB & widget snapshot fresh automatically)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'scb-refresh-data') {
    event.waitUntil(
      (async () => {
        await refreshDataCaches();
        await broadcastToClients({ type: 'SCB_PERIODIC_SYNC_COMPLETE', tag: event.tag, at: Date.now() });
      })()
    );
  }
});

// Web Push Notifications API
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Strategi Carta Bogel (SCB)',
    body: 'Semak kemas kini isyarat dagangan atau berita ekonomi terkini.',
    tag: 'scb-push-alert',
    url: '/?tab=signals&source=push',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = {
        ...payload,
        ...parsed,
      };
    } catch {
      const text = event.data.text();
      if (text) payload.body = text;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: payload.tag,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      renotify: true,
      data: { url: payload.url || '/' },
    })
  );
});

// Notification click handler: focus existing tab or launch deep-linked URL
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientsArr) => {
        for (const client of clientsArr) {
          if ('focus' in client) {
            if ('navigate' in client && targetUrl !== '/') {
              client.navigate(targetUrl).catch(() => {});
            }
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});

// Windows PWA Widgets API support
async function updateScbWidget(tag) {
  if (!self.widgets) return;
  try {
    const [tplRes, dataRes] = await Promise.all([
      fetch('/widgets/scb-widget-template.json'),
      fetch('/widgets/scb-widget-data.json'),
    ]);
    if (tplRes.ok && dataRes.ok) {
      const template = await tplRes.text();
      const dataObj = await dataRes.json();
      dataObj.updatedAt = new Date().toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
      });
      await self.widgets.updateByTag(tag, {
        template,
        data: JSON.stringify(dataObj),
      });
    }
  } catch {
    // Ignore when widgets runtime is unavailable
  }
}

self.addEventListener('widgetinstall', (event) => {
  event.waitUntil(updateScbWidget(event.widget.definition.tag));
});

self.addEventListener('widgetclick', (event) => {
  if (event.action === 'refresh') {
    event.waitUntil(updateScbWidget(event.widget.definition.tag));
  }
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
