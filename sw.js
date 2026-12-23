/* This small helper keeps a copy of the app on your phone, so it opens at once
   and without internet. It never touches your recipes: talks with your Google
   Sheet pass it by.
   When you put a new version online, the phone fetches it in the background and
   the app offers to restart. */
const SHELF = 'wuerdingers-list';
const FILES = ['./', 'app.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(SHELF).then(shelf => shelf.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const ask = e.request;
  if (ask.method !== 'GET' || new URL(ask.url).origin !== location.origin) return;
  const page = ask.mode === 'navigate', name = page ? './' : ask;
  e.respondWith((async () => {
    const shelf = await caches.open(SHELF), here = await shelf.match(name, {ignoreSearch: true}), before = page && here ? here.clone() : null;
    const fresh = fetch(page ? new Request('./', {cache: 'no-cache'}) : ask).then(async answer => {
      if (!answer.ok) return answer;
      const text = page ? await answer.clone().text() : '';
      if (page && !(text.includes('data-hosted') && text.trim().endsWith('</html>'))) return answer;      /* not the whole app, so don't keep it */
      const isNew = before && await before.text() !== text;
      await shelf.put(name, answer.clone());
      if (isNew) setTimeout(async () => (await self.clients.matchAll()).forEach(c => c.postMessage('new version')), 1500);
      return answer;
    });
    if (!here) return fresh;
    e.waitUntil(fresh.then(() => new Promise(done => setTimeout(done, 2000)), () => {}));
    return here;
  })());
});
