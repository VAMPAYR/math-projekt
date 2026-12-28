/* Offline copy of the site. The network answers first, so a published change shows at once.
   The saved copy answers when there is no connection, or when the connection takes too long.
   js/offline.js fills the same cache. Requests to other sites pass through untouched. */
const CACHE = 'math-projekt-v1';
const PATIENCE = 4000;
const SITE = /^(?:index\.html|manifest\.webmanifest|(?:assets|css|js|vendor)\/.+)?$/;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => event.waitUntil((async () => {
  const names = await caches.keys();
  await Promise.all(names.filter(name => name.startsWith('math-projekt-') && name !== CACHE).map(name => caches.delete(name)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const { request } = event;
  const scope = self.registration.scope;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const file = request.url.slice(scope.length).replace(/[?#].*$/, '');
  if (!SITE.test(file)) return;
  /* The start page has two addresses and one copy. */
  const key = scope + (file === 'index.html' ? '' : file);

  const network = fetch(request);
  event.waitUntil(network.then(async response => {
    if (response.ok && response.type === 'basic') await (await caches.open(CACHE)).put(key, response.clone());
  }).catch(() => { /* no connection, or no space left */ }));

  const saved = async () => (await caches.open(CACHE)).match(key);
  const late = new Promise(resolve => setTimeout(resolve, PATIENCE)).then(saved).then(copy => copy || network);
  /* A copy is made above from the same response, so the page gets its own clone. */
  event.respondWith(Promise.race([network.then(response => response.clone()), late.then(response => response.clone())])
    .catch(async error => { const copy = await saved(); if (copy) return copy; throw error; }));
});
