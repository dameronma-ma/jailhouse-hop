// Keeps a copy of the whole game on the device, so it opens with no internet.
// The build fills in VERSION and FILES. A new version is used the next time the game is opened.
const VERSION = '{{version}}';
const FILES = ['{{files}}'];
const CACHE = `hop-${VERSION}`;

async function keepEverything() {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })));
  await skipWaiting();
}

async function dropOldVersions() {
  const names = await caches.keys();
  await Promise.all(names.filter(n => n.startsWith('hop-') && n !== CACHE).map(n => caches.delete(n)));
  await clients.claim();
}

async function fromTheDevice(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(request, { ignoreSearch: true })) || fetch(request);
}

addEventListener('install', event => event.waitUntil(keepEverything()));
addEventListener('activate', event => event.waitUntil(dropOldVersions()));
addEventListener('fetch', event => {
  const { method, url } = event.request;
  if (method === 'GET' && new URL(url).origin === location.origin)
    event.respondWith(fromTheDevice(event.request));
});
