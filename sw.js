// Działanie bez internetu: przy instalacji zapisuje wszystkie pliki strony (FILES) i potem podaje je z tej kopii –
// bez ponownego pobierania przy każdej wizycie (szybciej, bez zbędnego ruchu i wpisów „Fetch finished loading”).
// VERSION wpisuje GitHub Actions przy publikacji (skrót commitu): każda publikacja zmienia sw.js, więc przeglądarka
// instaluje nową wersję z nową kopią plików, a starą usuwa. Lokalnie (VERSION = 'dev') nic nie jest zapisywane
// ani podmieniane – zmiany w plikach widać od razu. Nowy plik strony: dopisać do FILES (test offline tego pilnuje).
const VERSION = 'dev';
const CACHE = 'analiza-krwi-' + VERSION;
const FILES = [
"./",
"LICENSE",
"assets/fonts/OFL-exo-2.txt",
"assets/fonts/OFL-rajdhani.txt",
"assets/fonts/exo-2-latin-400-normal.woff2",
"assets/fonts/exo-2-latin-500-normal.woff2",
"assets/fonts/exo-2-latin-600-normal.woff2",
"assets/fonts/exo-2-latin-ext-400-normal.woff2",
"assets/fonts/exo-2-latin-ext-500-normal.woff2",
"assets/fonts/exo-2-latin-ext-600-normal.woff2",
"assets/fonts/rajdhani-latin-500-normal.woff2",
"assets/fonts/rajdhani-latin-600-normal.woff2",
"assets/fonts/rajdhani-latin-700-normal.woff2",
"assets/fonts/rajdhani-latin-ext-500-normal.woff2",
"assets/fonts/rajdhani-latin-ext-600-normal.woff2",
"assets/fonts/rajdhani-latin-ext-700-normal.woff2",
"assets/icons/apple-touch-icon.png",
"assets/icons/favicon.svg",
"assets/icons/icon-192.png",
"assets/icons/icon-512.png",
"assets/og-image.jpg",
"assets/sem/erytrocyt.jpg",
"assets/sem/leukocyt.jpg",
"assets/sem/limfocyt.jpg",
"assets/sem/trombocyt.jpg",
"assets/splash-scene.jpg",
"css/base.css",
"css/fonts.css",
"css/glossary.css",
"css/panels.css",
"css/results.css",
"css/splash.css",
"css/view.css",
"index.html",
"js/data/grupy.js",
"js/data/normy.js",
"js/data/ocena.js",
"js/data/struktury.js",
"js/data/wyniki.js",
"js/main.js",
"js/scene/callouts.js",
"js/scene/cells.js",
"js/scene/cull.js",
"js/scene/fisheye.js",
"js/scene/flow.js",
"js/scene/glossary-thumbs.js",
"js/scene/plasma.js",
"js/scene/protein-shapes.js",
"js/scene/proteins.js",
"js/scene/random.js",
"js/scene/results-scene.js",
"js/scene/ribbons.js",
"js/scene/switcher.js",
"js/scene/textures.js",
"js/scene/variants.js",
"js/scene/zoom.js",
"js/ui/panels.js",
"js/ui/results.js",
"js/ui/selection.js",
"js/ui/tooltips.js",
"manifest.webmanifest",
"vendor/three/LICENSE",
"vendor/three/addons/environments/RoomEnvironment.js",
"vendor/three/addons/postprocessing/BokehPass.js",
"vendor/three/addons/postprocessing/EffectComposer.js",
"vendor/three/addons/postprocessing/MaskPass.js",
"vendor/three/addons/postprocessing/OutputPass.js",
"vendor/three/addons/postprocessing/Pass.js",
"vendor/three/addons/postprocessing/RenderPass.js",
"vendor/three/addons/postprocessing/ShaderPass.js",
"vendor/three/addons/postprocessing/UnrealBloomPass.js",
"vendor/three/addons/shaders/BokehShader.js",
"vendor/three/addons/shaders/CopyShader.js",
"vendor/three/addons/shaders/LuminosityHighPassShader.js",
"vendor/three/addons/shaders/OutputShader.js",
"vendor/three/addons/utils/BufferGeometryUtils.js",
"vendor/three/build/three.module.js"
];

const DEV = VERSION === 'dev';
const LISTED = new Set(FILES);

self.addEventListener('install', (e) => {
  // cache: 'reload' – świeże pliki z serwera, nie z pamięci podręcznej HTTP przeglądarki
  e.waitUntil((DEV ? Promise.resolve() : caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Usuwa tylko poprzednie wersje własnej kopii – inne aplikacje pod tą samą domeną (np. *.github.io) zostają nietknięte
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('analiza-krwi-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Plik z listy → kopia (gdyby jej zabrakło – sieć). Pozostałe zapytania i tryb lokalny – zwykłe pobieranie przez przeglądarkę.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (DEV || req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  let rel = req.url.slice(self.registration.scope.length).split(/[?#]/)[0];
  if (rel === '' || rel === 'index.html') rel = './';
  if (!LISTED.has(rel)) return;
  const got = caches.open(CACHE).then((c) => c.match(rel === './' ? './' : req, { ignoreSearch: true })).then((r) => r || fetch(req));
  // LICENSE nie ma rozszerzenia – serwer może go podać jako plik do pobrania; jako tekst UTF-8 otwiera się w karcie (z polskimi znakami)
  e.respondWith(rel !== 'LICENSE' ? got : got.then((r) => r.ok ? r.blob().then((b) => new Response(b, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })) : r));
});
