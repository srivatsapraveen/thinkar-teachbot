// Install event
self.addEventListener('install', event => {
    /*
	event.waitUntil(
        caches.open('static-cache').then(cache => {
            console.log('Caching assets');
            return cache.addAll([
                '/',
                '/index.html',
                '/style.css',
                '/script.js',
                '/icon.png'
            ]);
        })
    );
	*/
    console.log('Service Worker installing.');
});

// Activate event
self.addEventListener('activate', event => {
    console.log('Service Worker activating.');
});

// Fetch event
self.addEventListener('fetch', event => {
    console.log('Fetching:', event.request.url);
    event.respondWith(
        caches.match(event.request).then(response => {
            // Serve cached response if found, else fetch from network
            return response || fetch(event.request);
        })
    );
});
