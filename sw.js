/* sw.js – Service Worker cho Văn thư số thành phố Đà Nẵng
 * Chiến lược: Network-First cho mã ứng dụng (luôn cập nhật bản mới),
 * Cache-First cho icon/asset tĩnh, bảo toàn toàn vẹn localStorage/dữ liệu người dùng khi nâng cấp phiên bản.
 */
const CACHE_VER = '8a5078aa38';
const SHELL_CACHE = 'vts-shell-' + CACHE_VER;
const CDN_CACHE = 'vts-cdn-v1';

const SHELL_URLS = [
  '/',
  '/index.html',
  '/cai-dat.html',
  '/huong-dan.html',
  '/privacy.html',
  '/quan-tri.html',
  '/patch.js',
  '/features.js',
  '/tools.js',
  '/manual-data.js',
  '/manifest.webmanifest',
  '/icons/logo-danang.png',
  '/icons/logo-dnic.png',
  '/icons/icon-48.png',
  '/icons/icon-72.png',
  '/icons/icon-96.png',
  '/icons/icon-144.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-192.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/icons/screenshot-desktop-editor.png',
  '/icons/screenshot-desktop-pdf.png',
  '/icons/welcome-hero.jpg'
];

const CDN_ORIGINS = [
  'https://cdnjs.cloudflare.com',
  'https://cdn.jsdelivr.net'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(cache =>
      Promise.allSettled(
        SHELL_URLS.map(u => cache.add(new Request(u, { cache: 'reload' })))
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k.startsWith('vts-shell-') && k !== SHELL_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'CLEAR_CACHES') {
    event.waitUntil(
      caches.keys().then(keys =>
        Promise.all(keys.filter(k => k.startsWith('vts-')).map(k => caches.delete(k)))
      )
    );
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Không bao giờ cache API hoặc các endpoint AI/Auth bên ngoài
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    return;
  }

  // Thư viện xử lý cục bộ từ CDN (JSZip, pdf.js, pdf-lib, Tesseract): Stale-While-Revalidate
  if (CDN_ORIGINS.includes(url.origin)) {
    event.respondWith(
      caches.open(CDN_CACHE).then(async cache => {
        const cached = await cache.match(req);
        const fetchPromise = fetch(req).then(resp => {
          if (resp && resp.ok) cache.put(req, resp.clone());
          return resp;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Ảnh icon & screenshot tĩnh: Cache-First để mở nhanh kể cả offline
  if (url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async cache => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const resp = await fetch(req);
          if (resp && resp.ok) cache.put(req, resp.clone());
          return resp;
        } catch (_) {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Không cache version.json ở SW để bộ kiểm tra phiên bản luôn đọc thẳng mạng
  if (url.pathname === '/version.json') {
    event.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }

  // App Shell (HTML, JS, manifest): Network-First để luôn nhận bản cập nhật mới nhất khi có mạng, dự phòng offline an toàn
  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then(resp => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          const cacheKey = url.pathname === '/' ? '/' : url.pathname;
          caches.open(SHELL_CACHE).then(cache => {
            cache.put(cacheKey, clone).catch(() => {});
          });
        }
        return resp;
      })
      .catch(async () => {
        const cache = await caches.open(SHELL_CACHE);
        const pathNorm = url.pathname === '/' ? '/' : url.pathname;
        const byPath = await cache.match(pathNorm, { ignoreSearch: true });
        if (byPath) return byPath;
        if (req.mode === 'navigate') {
          return (
            (await cache.match(url.pathname, { ignoreSearch: true })) ||
            (await cache.match('/')) ||
            (await cache.match('/index.html'))
          );
        }
        return Response.error();
      })
  );
});
