const CACHE = '__CACHE_NAME__';
const ASSETS = __ASSETS__;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(path => new URL(path, self.registration.scope).href))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('orbit-pages-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') return (await cache.match(new URL('index.html', self.registration.scope).href)) || fetch(req);
    const saved = await cache.match(req.url);
    if (!saved) return fetch(req);
    const range = req.headers.get('range');
    if (!range) return saved;
    const bytes = await saved.arrayBuffer();
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) return new Response(null, {status:416,headers:{'Content-Range':`bytes */${bytes.byteLength}`}});
    const size = bytes.byteLength;
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(Number(match[2]),size-1) : size-1;
    if (start >= size || start > end) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
    return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':saved.headers.get('Content-Type') || 'application/octet-stream','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
  })());
});
