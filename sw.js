// Naikkan versi cache agar perangkat memperbarui aset terbaru
const CACHE_NAME = 'jpo-pwa-v4.1';

const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './jpoLITE.html',
    './style.css',
    './javascript.js',
    './jpo.ico',
    './download.png',
    './manifest.json'
];

// 1. Instal Service Worker & Simpan Aset ke Cache
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Terinstal dan menyimpan cache');
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// 2. Aktifkan Service Worker & Bersihkan Cache Lama
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Aktif');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('[Service Worker] Menghapus cache lama:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    return self.clients.claim();
});

// 3. Strategi Fetch
self.addEventListener('fetch', (event) => {
    if (!(event.request.url.indexOf('http') === 0)) return;
    if (event.request.method !== 'GET') return;

    // A. API Google Apps Script -> Jaringan Pertama
    if (event.request.url.includes('script.google.com')) {
        event.respondWith(
            fetch(event.request).catch(() => {
                return new Response(JSON.stringify({ status: "error", message: "Offline" }), {
                    headers: { 'Content-Type': 'application/json' }
                });
            })
        );
        return;
    }

    // B. File Statis -> Stale-While-Revalidate (hanya cache respons valid)
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            const networkFetch = fetch(event.request).then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            }).catch(() => null);

            if (cachedResponse) {
                return cachedResponse;
            }

            return networkFetch.then((res) => {
                return res || new Response('Anda sedang offline. Pastikan tersambung internet untuk unduhan pertama.');
            });
        })
    );
});

// 4. Terima perintah skipWaiting dari popup update
self.addEventListener('message', (event) => {
    if (event.data && event.data.action === 'skipWaiting') {
        self.skipWaiting();
    }
});
