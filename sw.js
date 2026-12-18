const CACHE_NAME = 'sshihabb007-pwa-v33';
// Lean core app shell (runtime SWR & Network-First fetch handler caches pages, tools, and Three.js modes lazily on visit)
const STATIC_ASSETS = [
    './',
    './manifest.json',
    './css/style.css?v=3.0',
    './css/home-structure.css?v=1.2',
    './css/ayan-animations.css?v=1.4',
    './css/inner-theme.css?v=1.1',
    './css/certifications.css?v=1.2',
    './js/theme.js?v=2.9',
    './js/load-components.js?v=3.1',
    './js/home-data.js?v=1.3',
    './js/home-ui.js?v=1.6',
    './components/header.html?v=3.1',
    './components/footer.html?v=3.1',
    './asset/fav.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            // addAll fails silently on individual errors — use Promise.allSettled
            return Promise.allSettled(
                STATIC_ASSETS.map(url => cache.add(url).catch(e => console.warn('Cache miss:', url, e)))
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
                        console.log('Deleting old cache:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const requestUrl = new URL(event.request.url);

    // Skip non-GET, heavy files, and external CDN requests
    if (event.request.method !== 'GET') return;
    if (requestUrl.origin !== self.location.origin) return;
    if (requestUrl.pathname.endsWith('.wasm') ||
        requestUrl.pathname.endsWith('.wav') ||
        requestUrl.pathname.endsWith('.pdf')) return;

    // Network-first for HTML pages and extensionless navigations (e.g. /front/projects, /front/contact);
    // versioned /components/ fragments fall through to Stale-While-Revalidate for instant header paint
    if (!requestUrl.pathname.includes('/components/') &&
        (event.request.mode === 'navigate' || requestUrl.pathname.endsWith('.html') || requestUrl.pathname.endsWith('/'))) {
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    if (response && response.status === 200) {
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then(c => c.put(requestUrl.pathname, clone));
                    }
                    return response;
                })
                .catch(() => caches.match(requestUrl.pathname).then(r => r || caches.match(event.request)))
        );
        return;
    }

    // Stale-While-Revalidate for CSS/JS/assets (preserve query string so version bumps bust cache)
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            const networkFetch = fetch(event.request).then((response) => {
                if (response && response.status === 200 && response.type === 'basic') {
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return response;
            }).catch(() => cachedResponse || caches.match(event.request, { ignoreSearch: true }).then((r) => r || Response.error()));

            if (cachedResponse) {
                event.waitUntil(networkFetch);
                return cachedResponse;
            }
            return networkFetch;
        })
    );
});
