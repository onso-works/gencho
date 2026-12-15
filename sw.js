const CACHE = 'gencho-60ddcc04b3';
const FILES = ['./', 'manifest.json', 'icon.png'];
const LIBS = ["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js","https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(
    FILES.concat(LIBS).map(u => fetch(u, { cache: 'reload', mode: 'cors' }).then(r => { if (!r.ok) throw new Error(u); return c.put(u, r); }))
  )).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // 同じ場所にある他のアプリの控えは消さない
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('gencho-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {
    // 画面は最新を取りに行き、つながらなければ控えを出す
    e.respondWith(fetch(r.url, { cache: 'no-cache' }).then(res => {
      if (!res.ok) throw new Error(res.status);
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put('./', copy));
      return res;
    }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r.url).then(hit => hit || fetch(r)));
});
