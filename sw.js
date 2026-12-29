const CACHE = 'planner-v3';
const PAGE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const LIBS = ["https://cdn.tailwindcss.com/3.4.17", "https://unpkg.com/react@18.3.1/umd/react.production.min.js", "https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js", "https://unpkg.com/htm@3.1.1/dist/htm.js", "https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Great+Vibes&family=Tajawal:wght@300;400;500;700&display=swap"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(PAGE);
  await Promise.allSettled(LIBS.map(async u => c.put(u, await fetch(u, { mode: 'no-cors' }))));
  await self.skipWaiting();
})));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('planner-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET') return;
  const put = res => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  // صفحتنا: من النت الأول علشان التحديثات توصل، ولو مفيش نت من المحفوظ
  if (url.origin === location.origin) e.respondWith(fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match('index.html'))));
  // المكتبات والخطوط: من المحفوظ الأول
  else e.respondWith(caches.match(r.url).then(x => x || fetch(r).then(put)));
});
