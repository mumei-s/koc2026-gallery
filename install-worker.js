/* Only handle launches of this gallery. Artwork, note links and other sites use the browser cache normally. */
const home = new URL(self.registration.scope);
const offline = '<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>キング・オブ・コミュ障2026</title><style>body{margin:2rem auto;padding:1rem;max-width:32rem;background:#1c1128;color:#fff1ff;font:1rem/1.7 system-ui}a{color:#edc7ff}</style><h1>キング・オブ・コミュ障2026</h1><p>大会ガイドを表示するには、インターネットに接続してください。</p><a href="./">もう一度開く</a></html>';
// Activate the revised navigation policy without waiting for every old tab to close.
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  // Disable preload: we make exactly one conditional navigation request below.
  event.waitUntil(Promise.all([self.clients.claim(), self.registration.navigationPreload?.disable()]));
});
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return;
  const target = new URL(event.request.url);
  if (target.origin !== home.origin || (target.pathname !== home.pathname && target.pathname !== home.pathname + 'index.html')) return;
  event.respondWith((async () => {
    // Revalidate only the gallery document on each actual navigation. Images, scripts,
    // localStorage and other routes are unaffected; no interval/background polling.
    try { return await fetch(event.request, {cache:'no-cache'}); }
    catch { return new Response(offline, {status:503, headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}); }
  })());
});
