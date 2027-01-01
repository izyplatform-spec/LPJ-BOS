// Naikkan angka versi ini jika ingin membuang simpanan lama
const CACHE = 'lpj-bos-v3';
const CANGKANG = ['./', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'];
// Hanya pustaka statis. Permintaan data Firebase/Firestore tidak pernah disimpan.
const PUSTAKA = ['www.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(CANGKANG)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
    e.waitUntil(caches.keys()
        .then(k => Promise.all(k.filter(x => x.startsWith('lpj-bos-') && x !== CACHE).map(x => caches.delete(x))))
        .then(() => self.clients.claim()));
});

async function simpan(req, res) {
    if (res.ok || res.type === 'opaque') (await caches.open(CACHE)).put(req, res.clone());
    return res;
}

self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin === location.origin) {
        if (url.pathname.startsWith('/__/')) return;
        // jaringan dulu agar pembaruan langsung terpakai; simpanan hanya saat offline
        e.respondWith(fetch(req).then(res => simpan(req, res))
            .catch(async () => (await caches.match(req)) || (req.mode === 'navigate' ? caches.match('./') : Response.error())));
    } else if (PUSTAKA.includes(url.hostname)) {
        e.respondWith(caches.match(req).then(ada => ada || fetch(req).then(res => simpan(req, res))));
    }
});
