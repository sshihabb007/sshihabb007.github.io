const CACHE_NAME = 'sshihabb007-pwa-v30';
const CORE_SHELL_ASSETS = [
    './',
    './manifest.json',
    './css/style.css?v=3.4',
    './js/theme.js?v=3.2',
    './js/load-components.js?v=3.4',
    './js/portfolio-uupm.js?v=3.3',
    './js/certifications.js?v=3.4',
    './js/shihab-security.js',
    './asset/fav.png',
    './asset/og-card.jpg',
    './asset/badges/gemini-certified-educator.webp',
    './asset/badges/gemini-certified-faculty.webp',
    './asset/badges/gemini-certified-university-student.webp',
    './asset/badges/google-certified-educator-level-2.webp',
    './asset/badges/google-certified-educator-level-1.webp',
    './components/header.html?v=3.4',
    './components/footer.html?v=3.4',
    './tools/',
    './front/projects',
    './front/certifications',
    './front/contact'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            Promise.allSettled(
                CORE_SHELL_ASSETS.map((url) => cache.add(url).catch(() => {}))
            )
        )
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            if (self.registration.navigationPreload) {
                try {
                    await self.registration.navigationPreload.enable();
                } catch (e) {
                    // Navigation preload unsupported
                }
            }
            const cacheNames = await caches.keys();
            await Promise.all(
                cacheNames.map((cache) => (cache !== CACHE_NAME ? caches.delete(cache) : Promise.resolve()))
            );
            await self.clients.claim();
        })()
    );
});

self.addEventListener('fetch', (event) => {
    const requestUrl = new URL(event.request.url);

    if (event.request.method !== 'GET') return;
    if (requestUrl.origin !== self.location.origin) return;
    if (requestUrl.pathname.endsWith('.wasm') ||
        requestUrl.pathname.endsWith('.wav') ||
        requestUrl.pathname.endsWith('.pdf')) return;

    // 1. HTML Navigations (including extensionless GitHub Pages routes): Network-First + Navigation Preload
    if (event.request.mode === 'navigate') {
        event.respondWith(
            (async () => {
                try {
                    const preload = await event.preloadResponse;
                    const response = preload || await fetch(event.request);
                    if (response && response.status === 200 && response.type === 'basic') {
                        const clone = response.clone();
                        event.waitUntil(caches.open(CACHE_NAME).then((c) => c.put(event.request, clone)));
                    }
                    return response;
                } catch (err) {
                    const cached =
                        (await caches.match(event.request, { ignoreSearch: true })) ||
                        (await caches.match(requestUrl.pathname + '.html')) ||
                        (await caches.match(requestUrl.pathname.replace(/\/$/, '') + '/index.html')) ||
                        (await caches.match('./'));
                    return cached || new Response('Offline — please reconnect to view this page.', {
                        status: 503,
                        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
                    });
                }
            })()
        );
        return;
    }

    // 2. Versioned CSS, JS, component partials, and assets: Stale-While-Revalidate
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            const networkPromise = fetch(event.request)
                .then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        const clone = response.clone();
                        event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)));
                    }
                    return response;
                })
                .catch(async () => {
                    const fallback = cachedResponse || await caches.match(event.request, { ignoreSearch: true });
                    return fallback || new Response('', { status: 503 });
                });

            if (cachedResponse) {
                event.waitUntil(networkPromise);
                return cachedResponse;
            }
            return networkPromise;
        })
    );
});
