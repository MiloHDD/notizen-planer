const CACHE = 'planer-v46';
const ZIEL = 'planer-ziel'; // merkt sich, welche Erinnerung angetippt wurde
const ASSETS = ['./', 'index.html', 'style.css', 'app.js', 'chat.js', 'admin.js', 'look.js', 'supabase.js', 'icon.svg', 'manifest.webmanifest', 'changelog.json', 'sprueche.js', 'arten.js', 'pet.js', 'play.js', 'tiere.js', 'album-texte.js', 'album.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== ZIEL).map(k => caches.delete(k))))); self.clients.claim(); });
// Network first for the app's own files, so updates arrive; cache as offline fallback.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('changelog.json')) return;
  // no-cache: always ask the server (cheap 304), so a new release shows up right away instead of after the 10-min browser cache
  const net = e.request.mode === 'navigate' ? fetch(e.request) : fetch(e.request, { cache: 'no-cache' });
  e.respondWith(net.then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
// Push-Erinnerungen
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Unser Planer', {
    body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag, // gleiche Art noch mal: trotzdem klingeln (Android bliebe sonst stumm)
    icon: 'icon-192.png', badge: 'badge-96.png', lang: 'de', data: { url: d.url || './' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil((async () => {
    // Erst merken: Eine schlafende App (iPhone) bekommt die Nachricht unten manchmal nicht und schaut dann beim Aufwachen hier nach
    await caches.open(ZIEL).then(c => c.put('ziel', new Response(JSON.stringify({ url, t: Date.now() })))).catch(() => {});
    const list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const scope = self.registration.scope, w = list.find(w => w.url.startsWith(scope) && !w.url.startsWith(scope + 'vorschau/'));
    if (!w) return clients.openWindow(url);
    w.postMessage({ type: 'open', url });
    return w.focus().catch(() => clients.openWindow(url));
  })());
});
