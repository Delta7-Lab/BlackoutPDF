// Fa funzionare l'app senza internet. I PDF non passano mai da qui: il service worker vede solo i file dell'app.
// Il lettore di scansioni (vendor/ocr) non è in BASE: pesa diversi MB e si conserva solo dopo il primo uso.
// Cambia VERSIONE quando cambi qualcosa in vendor/, fonts/ o icons/.
const VERSIONE = 'blackoutpdf-2';
const BASE = ['./', 'index.html', 'privacy.html', 'privacy-it.html', 'stile.css', 'manifest.webmanifest', 'esempio.pdf', 'example.pdf', 'js/app.js', 'js/lingua.js', 'js/titolo.js', 'js/libreria.js', 'js/testo.js', 'js/ricerca.js', 'js/nomi.js', 'js/estero.js', 'js/tipi.js', 'js/memoria.js', 'js/nuovo-pdf.js', 'js/scansioni.js', 'js/codici.js', 'js/lettore.js',
  'fonts/archivo-black.woff', 'fonts/dm-sans.woff', 'icons/icona.svg', 'icons/icona-180.png', 'vendor/pdfjs/pdf.min.mjs', 'vendor/pdfjs/pdf.worker.min.mjs',
  'vendor/pdfjs/wasm/openjpeg.wasm', 'vendor/pdfjs/wasm/jbig2.wasm', 'vendor/pdfjs/wasm/qcms_bg.wasm'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^(blackoutpdf|anonimizza)-/.test(x) && x !== VERSIONE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const metti = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(VERSIONE).then(k => k.put(e.request, c))); } return r; };
  e.respondWith(/\/(vendor|fonts|icons)\//.test(u.pathname)
    ? caches.match(e.request).then(r => r || fetch(e.request).then(metti))
    : fetch(e.request, { cache: 'no-cache' }).then(metti).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
