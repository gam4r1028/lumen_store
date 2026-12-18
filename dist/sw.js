/*
 * Service Worker каталога «Слой».
 * Стратегия: ядро и статика — из кэша с обновлением в фоне, навигация — сеть
 * с офлайн-фоллбэком на закэшированный index.html. Хэшированные файлы сборки
 * кэшируются при первом запросе и дальше отдаются мгновенно.
 */
const VERSION = 'sloy-v1.0.0';
const CACHE_PREFIX = 'sloy-';
const CORE_CACHE = `${VERSION}-core`;
const RUNTIME_CACHE = `${VERSION}-runtime`;

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CORE_CACHE);
      await Promise.allSettled(
        CORE_ASSETS.map(async (asset) => {
          const url = new URL(asset, self.registration.scope).href;
          const response = await fetch(new Request(url, { cache: 'reload' }));
          if (response && response.ok) await cache.put(url, response);
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // Удаляем только свои устаревшие кэши: origin на GitHub Pages общий для всех проектов.
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CORE_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Перехватываем только свой источник, сторонние сайты не трогаем.
  if (url.origin !== self.location.origin) return;

  const scope = self.registration.scope;
  const indexUrl = new URL('./index.html', scope).href;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(request);
          if (fresh && fresh.ok) {
            const copy = fresh.clone();
            const cache = await caches.open(RUNTIME_CACHE);
            // Сохраняем и точный адрес, и корневой index.html — на случай офлайн-перезагрузки.
            cache.put(request, copy.clone()).catch(() => {});
            cache.put(indexUrl, copy.clone()).catch(() => {});
            cache.put(new URL('./', scope).href, copy.clone()).catch(() => {});
          }
          return fresh;
        } catch {
          const core = await caches.open(CORE_CACHE);
          const cached =
            (await caches.match(request, { ignoreSearch: true })) ||
            (await core.match(indexUrl)) ||
            (await caches.match(indexUrl, { ignoreSearch: true }));
          return (
            cached ||
            new Response(
              '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#000;color:#f5f5f7;font-family:sans-serif;text-align:center;padding:24px"><div><h1 style="font-size:24px;margin:0 0 8px">Нет подключения к сети</h1><p style="color:#a1a1a6;margin:0">Откройте каталог «Слой» после подключения к интернету — дальше он будет работать офлайн.</p></div></body></html>',
              { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
            )
          );
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok && fresh.type === 'basic') {
          const cache = await caches.open(RUNTIME_CACHE);
          cache.put(request, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch (error) {
        // Для не-навигационных запросов без кэша возвращаем сетевую ошибку.
        throw error;
      }
    })(),
  );
});
