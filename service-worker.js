/* ═══════════════════════════════════════════════════════════════
   Service Worker — Time Management
   دروست کراوە لە لایان کۆمپانیای Itqana
   • کاش کردنی فایلەکان بۆ کارکردن بە ئۆفلاین
   • پیشاندانی نۆتیفیکەیشن لە ئەپ
   ═══════════════════════════════════════════════════════════════ */

const CACHE_NAME = 'itqana-tm-v2';

const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800&family=Amiri:wght@400;700&display=swap'
];

/* INSTALL */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.all(
        STATIC_ASSETS.map(url => cache.add(url).catch(e => console.warn('[SW] skip:', url, e)))
      )
    )
  );
  self.skipWaiting();
});

/* ACTIVATE */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* FETCH — cache-first */
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        // بە ئارامی نوێی بکەرەوە
        fetch(event.request)
          .then(res => { if (res && res.status === 200) caches.open(CACHE_NAME).then(c => c.put(event.request, res)); })
          .catch(() => {});
        return cached;
      }
      return fetch(event.request)
        .then(res => {
          if (!res || res.status !== 200 || res.type === 'opaque') return res;
          caches.open(CACHE_NAME).then(c => c.put(event.request, res.clone()));
          return res;
        })
        .catch(() => event.request.mode === 'navigate' ? caches.match('./index.html') : null);
    })
  );
});

/* MESSAGE — پیشاندانی نۆتیفیکەیشن لەلایەن ئەپەوە */
self.addEventListener('message', event => {
  if (!event.data) return;
  if (event.data.type === 'SHOW_NOTIFICATION') showNotif(event.data.payload);
  if (event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function showNotif(data) {
  try {
    await self.registration.showNotification(data.title || 'بەڕێوەبردنی کات', {
      body:    data.body   || '',
      tag:     data.tag    || `tm-${Date.now()}`,
      icon:    './icon-192.png',
      badge:   './icon-192.png',
      vibrate: data.vibrate ? [200,100,200] : [],
      dir: 'rtl', lang: 'ckb',
      requireInteraction: false,
      renotify: true,
      data: { url: data.url || './' }
    });
  } catch (e) { console.warn('[SW] showNotif:', e); }
}

/* NOTIFICATION CLICK */
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = event.notification.data?.url || './';
  event.waitUntil(
    self.clients.matchAll({ type:'window', includeUncontrolled:true })
      .then(clients => {
        const w = clients.find(c => 'focus' in c);
        if (w) { w.postMessage({ type:'NAVIGATE', url }); return w.focus(); }
        if (self.clients.openWindow) return self.clients.openWindow(url);
      })
  );
});
