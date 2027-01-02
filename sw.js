/* This small helper keeps a copy of the app on your phone, so it opens at once
   and without internet. It never touches your recipes: talks with your Google
   Sheet pass it by.
   When you put a new version online, the phone fetches it in the background and
   the app offers to restart.
   It also shows the notifications, because it can be woken up while the app is closed. */
const SHELF = 'wuerdingers-list';
const FILES = ['./', 'app.webmanifest', 'icon-w-192.png', 'icon-w-512.png', 'icon-w-180.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(SHELF).then(shelf => shelf.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

/* The app asks whether this helper knows notifications.
   Or it says that another of its windows is in the way, usually a forgotten browser tab that Android has put to sleep.
   So all its windows in the background start again. Your list is saved, nothing gets lost. */
self.addEventListener('message', e => {
  if (e.data === 'bell?') e.ports[0]?.postMessage('yes');
  if (e.data !== 'others') return;
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(all => Promise.all(all.filter(c => c.id !== e.source?.id && c.visibilityState === 'hidden').map(c => {
    const to = new URL(c.url); to.search = '?' + Date.now();
    return c.navigate(to.href).catch(() => {});
  }))));
});

/* ---- Notifications ----
   A knock from your Google Sheet arrives here, and it is empty. So the helper asks the sheet what it was about.
   Without an answer within five seconds it uses the last plan it knows, and if that has nothing new, it waits three more.
   Not longer, because an iPhone stops the helper after ten seconds and insists that every knock shows something. */
const BELL = 'wuerdingers-bell', nameOf = x => x[0] + ' ' + x[1];
self.addEventListener('push', e => e.waitUntil((async () => {
  const box = await caches.open(BELL), look = async (name, other) => { try { return await (await box.match(name)).json(); } catch { return other; } };
  const me = await look('me', {}), shown = await look('shown', []), now = Date.now(), news = l => l.filter(x => !shown.includes(nameOf(x))), late = ms => new Promise(done => setTimeout(done, ms));
  const kept = (await look('plan', [])).filter(x => x[0] < now + 180000 && x[0] > now - 10800000);
  const answer = me.link ? fetch(me.link, {method: 'POST', body: JSON.stringify({job: 'due', key: me.key, device: me.device})}).then(r => r.json()).catch(() => null) : null;
  let said = await Promise.race([answer, late(5000)]);
  if (!said && !news(kept).length) said = await Promise.race([answer, late(3000)]);
  if (said && said.plan) await box.put('plan', new Response(JSON.stringify(said.plan)));
  const list = said && said.list || kept, fresh = news(list), show = fresh.length ? fresh.slice(-5) : said && list.length ? list.slice(-1) : [[now, "Wuerdinger's List", me.text || '', '']];
  if (!said && !fresh.length) await box.put('blank', new Response(JSON.stringify(now)));      /* the app looks into it when it is opened */
  await box.put('shown', new Response(JSON.stringify([...shown, ...fresh.map(nameOf)].slice(-80))));
  for (const x of show) await self.registration.showNotification(x[1], {body: x[2] || '', tag: nameOf(x), icon: 'icon-w-192.png', badge: BADGE, lang: me.lang, data: {to: x[3] || ''}});
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const to = (e.notification.data && e.notification.data.to) || '';
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(all => {
    const open = all.find(c => c.visibilityState === 'visible') || all[0];
    if (!open) return self.clients.openWindow('./' + (to && '#' + to));
    if (to) open.postMessage({go: to});
    return open.focus();
  }));
});
/* The little white W in the status bar of an Android phone */
const BADGE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAAAYFBMVEUAAAD///////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAw2ciRAAAAIHRSTlMA/gTQLbCOcU4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAABiNhWIAAAOhSURBVHja7VndmusqCI0I4vs/8U6aJgZcqD3nm7twM9NWXbD4EXXbXnnllVeQ0Ef+cH3z5y/WJ5Vc6EeEh8ljAog4p0PYIMxII286xQDn+ik9lySnJDCbrlEblZxrhEBb/a6ftI3ZJ3GlWC3aNKdj0YPYk4EIgTa5ADI3o+sxqUQ0XVrpgfBVMOOxO35qwpfR30ky06psm16TcZTQVh4A+VS5uSWwu5kt5TEX+yo95bPgw6oSAWjywoEBdmRxAAFHu6GytP7+ZTbD9Aw+Gtv9GWIQcrg+Wz10swApym8yzsvhMOPi01ILwGH+POfG65N3VTl/yWkcRh8ESSBFoyxuXrUAulABXJXBWRwBhKnWciXWo3MxoCgvGg+9gNPFAkT+swYEvvKDTlsdQF0zHlGJGNopcemnkxKmsaV9EjQASWMv38YLhZaCJEAAecxQvYYqAKgAQLvwJcjuNZepRHUXJMFV3Ax5DAEa9RpQiRlK1MWvQoByj69BwhApAuAOoAwtYIotEARQO/fI0IJ6RbTXI2DooojHtb5ZUChgEpWJWw+LDgFuEyWIBb9Xmq7CFpGKALibuVAm2jDjIBBG1JWxssbQRYdJhLGXI4YojwF05gQGCTpl6FbWlhGYy1bDPoYKBGAioIDOOaI1hmrrrvmnzUS2NYYqEUxDXFAFTJww1CLepkmFTqg/M/Twpq1UuN5Rl5+rMQSODSjXONQgYOiph0tEnu3o/oQ6jqF+PwX7IZHdyumHGOrH9McEX2vUaFcmLu63i77U+O3kyS9myGrpyvm8WJZHBPLUgN5M8vcMYZmJKjX7SIs5xizfQY4ZypNqYgjEJHxNCPeySVNgYyyH+3nEkM7aGpPmFe9W37ZQJlkcuKo5kXDHc53i0a9CoHWNjhjGw0VcoGDzcIObF5zI1fGA0ziDY2jH0WmC61jspxLyB5sr6gPhUMTuFFaN/TPH/pkeII7O2F6CHJdqzkzccOnwGNP04Jo7ai3nkhcK0WRndZxzmosE12F1Mu+MyzIHWL/LAJkV5d3sHsBv7GF5ixrpcQiNm3ATGTTzVR7cUo8IFro7WZp6anDFLnO9xtFQh9f6FNlgmrERlTp5NiA82dXfGKFMnyV2BBZwnF47k+m28Hazj6gGotBGS3crmdeeVY7VWE+MLMG7Qm9o1vVnmzOjmL+pFeS9gZDRAwe+x3T/QC2oFhEpWmn8RPMfn9tM8/Q3L3N0y/v++corr/wf+QfnihhISwVesQAAAABJRU5ErkJggg==';

/* ---- Photos of the world kitchen ----
   They come from Wikimedia Commons. Once seen, a photo stays on the phone, so it's there without internet, too. */
const PHOTOS = 'wuerdingers-photos';
async function photo(ask) {
  const box = await caches.open(PHOTOS), here = await box.match(ask.url); if (here) return here;
  const answer = await fetch(ask);
  if (answer.ok && answer.type === 'cors') { const copy = answer.clone(); box.put(ask.url, copy).then(async () => { const all = await box.keys(); if (all.length > 350) await Promise.all(all.slice(0, 80).map(x => box.delete(x))); }).catch(() => {}); }
  return answer;
}

self.addEventListener('fetch', e => {
  const ask = e.request;
  if (ask.method === 'GET' && ask.mode === 'cors' && ask.url.startsWith('https://upload.wikimedia.org/')) return e.respondWith(photo(ask));
  if (ask.method !== 'GET' || new URL(ask.url).origin !== location.origin) return;
  const page = ask.mode === 'navigate', name = page ? './' : ask;
  e.respondWith((async () => {
    const shelf = await caches.open(SHELF), here = await shelf.match(name, {ignoreSearch: true}), before = page && here ? here.clone() : null;
    if (here && ask.url.includes('/valley/')) return here;      /* a picture never changes: a new one has a new name */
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
