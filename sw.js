/* Chỉ giữ khung app (mã, chữ, hình) để mở nhanh. Số liệu không bao giờ đi qua đây. */
const BAN = 'sct-bd0601cc0f', TEP = ["./", "giao-dien.css", "giao-dien.js", "hoi-ai.js", "ket-noi.js", "so-rieng.js", "manifest.webmanifest", "icon-192.png", "icon-180.png", "chu-latin-500.woff2", "chu-latin-700.woff2", "chu-latin-800.woff2", "chu-vietnamese-500.woff2", "chu-vietnamese-700.woff2", "chu-vietnamese-800.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(BAN).then(c => c.addAll(TEP.map(t => new Request(t, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const ds = await caches.keys();
  await Promise.all(ds.filter(k => k.startsWith('sct-') && k !== BAN).map(k => caches.delete(k)));
  await self.clients.claim();
  // Bản đầu tiên chưa biết tự nạp lại khi có bản mới, nên nạp lại giúp nó.
  if (ds.includes('sct-02f6605530')) (await self.clients.matchAll({ type: 'window' })).forEach(c => c.navigate(c.url).catch(() => {}));
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(dang-nhap|gioi-thieu|quyen-rieng-tu|huong-dan)\.html$/.test(u.pathname)) return;
  e.respondWith(caches.open(BAN).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
