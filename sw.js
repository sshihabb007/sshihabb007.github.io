const CACHE_NAME = 'sshihabb007-pwa-v36';
const STATIC_ASSETS = [
    './',
    './manifest.json',
    './css/style.css?v=3.0',
    './css/content-sections.css?v=1.0',
    './js/theme.js?v=3.0',
    './js/load-components.js?v=3.2',
    './asset/fav.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.allSettled(
                STATIC_ASSETS.map((url) => cache.add(url).catch((e) => console.warn('Cache miss:', url, e)))
            );
        })
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                    return Promise.resolve();
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const requestUrl = new URL(event.request.url);

    if (event.request.method !== 'GET') return;
    if (requestUrl.origin !== self.location.origin) return;
    if (
        requestUrl.pathname.endsWith('.wasm') ||
        requestUrl.pathname.endsWith('.wav') ||
        requestUrl.pathname.endsWith('.pdf')
    ) {
        return;
    }

    if (
        !requestUrl.pathname.includes('/components/') &&
        (event.request.mode === 'navigate' || requestUrl.pathname.endsWith('.html') || requestUrl.pathname.endsWith('/'))
    ) {
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    if (response && response.status === 200) {
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then((c) => c.put(requestUrl.pathname, clone));
                    }
                    return response;
                })
                .catch(() =>
                    caches
                        .match(requestUrl.pathname)
                        .then((r) => r || caches.match(event.request))
                        .then((r) => r || caches.match('./404.html'))
                        .then((r) => r || Response.error())
                )
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            const networkFetch = fetch(event.request)
                .then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        const responseClone = response.clone();
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, responseClone);
                        });
                    }
                    return response;
                })
                .catch(() =>
                    cachedResponse ||
                    caches.match(event.request, { ignoreSearch: true }).then((r) => r || Response.error())
                );

            if (cachedResponse) {
                event.waitUntil(networkFetch);
                return cachedResponse;
            }
            return networkFetch;
        })
    );
});
