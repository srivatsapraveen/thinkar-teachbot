self.addEventListener('install', (event) => {
    console.log('Service Worker installing.');
    /*
	event.waitUntil(
        caches.open('v1').then((cache) => {
            return cache.addAll([
                '/fe/main/index_mob.html',
                '/rubix/pwa_mob/manifest.json',
                '/rubix/pwa_mob/icon.png'
            ]);
        })
    );
	*/
});

self.addEventListener('activate', (event) => {
    console.log('Service Worker activating.');
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});
