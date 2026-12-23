// Keeps a copy of the whole game on the device, so it opens with no internet. A new version is used the next time it is opened.
const CACHE = 'hop-745c22d1542c', FILES = ["./", "audio.js", "climb.js", "draw.js", "font.js", "game.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "naughty.js", "ride.js", "sprites.js", "stages.js"];
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hop-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request))); });
