// Keeps the app itself on the phone so it opens without internet. Change VERSION after editing any file.
const VERSION = 'app-v4';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'fun.js', 'pov.js', 'parser.js', 'voices.js', 'tts-worker.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/shrikhand-400.woff2', 'fonts/bowlby-one-400.woff2', 'fonts/ibm-plex-mono-400.woff2', 'fonts/ibm-plex-mono-500.woff2', 'fonts/ibm-plex-mono-600.woff2', 'fonts/gochi-hand-400.woff2', 'img/grain.webp', 'img/scene.webp', 'img/scene-night.webp', 'img/branch.webp', 'img/branch-night.webp', 'img/reading.webp',
  'vendor/jszip.min.js', 'vendor/pdf.min.mjs', 'vendor/pdf.worker.min.mjs', 'vendor/phonemizer.js', 'vendor/ort.wasm.min.mjs', 'vendor/ort-wasm-simd-threaded.mjs', 'vendor/ort-wasm.part0', 'vendor/ort-wasm.part1'];
addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('app-') && k !== VERSION).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(e.request);
    // Page scanning files are only saved once they are first used
    if (r.ok && r.status === 200 && u.pathname.includes('/vendor/ocr/')) e.waitUntil(c.put(e.request, r.clone()));
    return r;
  })());
});
