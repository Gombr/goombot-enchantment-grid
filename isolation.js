// GitHub Pages does not set the isolation headers needed by threaded libvips.
// Limit interception to the viewer document and its worker scripts.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (!['', 'index.html', 'render.js', 'finish.js', 'vips.js'].includes(
    request.url.split('?')[0].replace(self.registration.scope, ''))) return;
  event.respondWith(fetch(request).then(response => {
    const headers = new Headers(response.headers);
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
    return new Response(response.body, {status: response.status, headers});
  }));
});
