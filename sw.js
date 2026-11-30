/* sw.js – Service Worker cho Văn thư số thành phố Đà Nẵng
 * Chiến lược: Network-First cho mã ứng dụng (để luôn tự cập nhật bản mới từ GitHub/Cloudflare),
 * dự phòng Offline đầy đủ cho App Shell và các thư viện xử lý cục bộ (.docx, PDF, OCR).
 */
const CACHE_VER = 'f3b87b6601';
const SHELL_CACHE = 'vts-shell-' + CACHE_VER;
const CDN_CACHE = 'vts-cdn-v1';

const SHELL_URLS = [
  '/',
  '/index.html',
  '/cai-dat.html',
  '/patch.js',
  '/features.js',
  '/tools.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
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

  const url = new URL(req.url);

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

  // Ảnh icon tĩnh: Cache-First để mở nhanh kể cả offline
  if (url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async cache => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const resp = await fetch(req);
        if (resp && resp.ok) cache.put(req, resp.clone());
        return resp;
      })
    );
    return;
  }

  // Không cache version.json ở SW để bộ kiểm tra phiên bản luôn đọc thẳng mạng
  if (url.pathname === '/version.json') {
    event.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }

  // App Shell (HTML, JS, manifest): Network-First để luôn nhận bản cập nhật mới nhất khi có mạng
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
        const byPath = await cache.match(url.pathname, { ignoreSearch: true });
        if (byPath) return byPath;
        if (req.mode === 'navigate') {
          return (await cache.match('/')) || (await cache.match('/index.html'));
        }
        return Response.error();
      })
  );
});
