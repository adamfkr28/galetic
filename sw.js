/* GALETIC — Service Worker
   - Shell aplikasi: network-first, fallback cache (selalu dapat versi terbaru saat online)
   - Gambar & font: stale-while-revalidate
   - Supabase API: tidak di-cache
   - musik.mp3 TIDAK di-precache (5 MB) */

const VERSION = 'galetic-v6.0.0';
const SHELL = ['./', './index.html', './style.css', './app.js', './manifest.json',
    './src/js/config.js', './src/js/supabase.js', './src/js/auth.js', './src/js/gallery.js',
    './src/js/upload.js', './src/js/lightbox.js', './src/js/ui.js', './src/js/i18n.js',
    './src/js/theme.js', './src/js/favorites.js', './src/js/install.js', './src/js/bloom.js'];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => {}));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') return;
    if (url.pathname.endsWith('.mp3') || req.headers.has('range')) return;

    // API Supabase (REST/Auth) selalu langsung ke jaringan; foto di storage boleh di-cache
    if (url.hostname.endsWith('supabase.co') && !url.pathname.includes('/storage/v1/object/public/')) return;

    if (req.destination === 'image' || url.hostname.includes('fonts.g')) {
        e.respondWith(caches.open(VERSION).then(async (cache) => {
            const hit = await cache.match(req);
            const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; }).catch(() => hit);
            return hit || net;
        }));
        return;
    }

    if (url.origin === location.origin) {
        e.respondWith(fetch(req).then(res => {
            if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
            return res;
        }).catch(() => caches.match(req).then(h => h || caches.match('./index.html'))));
    }
});
