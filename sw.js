const CACHE_NAME = 'sshihabb007-pwa-v37';
const CORE_SHELL_ASSETS = [
    './',
    './index.html',
    './404.html',
    './manifest.json',
    './css/style.css?v=3.0',
    './css/content-sections.css?v=1.0',
    './js/theme.js?v=3.0',
    './js/load-components.js?v=3.2',
    './js/contact-form.js?v=1.1',
    './js/shihab-security.js',
    './asset/fav.png',
    './asset/icon-192.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            Promise.allSettled(
                CORE_SHELL_ASSETS.map((url) =>
                    cache.add(url).catch((err) => console.warn('Precache skip:', url, err))
                )
            )
        )
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) =>
            Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                    return Promise.resolve();
                })
            )
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const requestUrl = new URL(event.request.url);
    if (requestUrl.origin !== self.location.origin) return;

    const lowerPath = requestUrl.pathname.toLowerCase();
    if (
        lowerPath.endsWith('.wasm') ||
        lowerPath.endsWith('.wav') ||
        lowerPath.endsWith('.pdf')
    ) {
        return;
    }

    const isNavigation = event.request.mode === 'navigate';
    const isHtmlDoc =
        (lowerPath.endsWith('.html') || lowerPath.endsWith('/')) &&
        !lowerPath.includes('/components/');

    if (isNavigation || isHtmlDoc) {
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        const clone = response.clone();
                        event.waitUntil(
                            caches.open(CACHE_NAME).then((cache) => cache.put(requestUrl.pathname, clone))
                        );
                    }
                    return response;
                })
                .catch(() =>
                    caches
                        .match(requestUrl.pathname)
                        .then((match) => match || caches.match(event.request))
                        .then((match) => match || caches.match('./404.html'))
                        .then((match) => match || Response.error())
                )
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            const networkFetch = fetch(event.request)
                .then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                    }
                    return response;
                })
                .catch(() =>
                    cachedResponse ||
                    caches
                        .match(event.request, { ignoreSearch: true })
                        .then((fallback) => fallback || Response.error())
                );

            event.waitUntil(networkFetch);
            return cachedResponse || networkFetch;
        })
    );
});
