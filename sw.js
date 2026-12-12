// Działanie bez internetu: przy pierwszej wizycie zapisuje wszystkie pliki strony w pamięci przeglądarki.
// Z internetem zawsze pobiera najnowsze pliki z serwera (i odświeża ich kopię) – nowa wersja strony jest od razu widoczna.
// Bez internetu podaje zapisane kopie. Nowy plik strony: dopisać go do FILES (inaczej trafi do kopii dopiero po pierwszym użyciu).
const CACHE = 'analiza-krwi-v1';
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
"js/scene/proteins.js",
"js/scene/random.js",
"js/scene/ribbons.js",
"js/scene/textures.js",
"js/scene/zoom.js",
"js/ui/ocena.js",
"js/ui/panels.js",
"js/ui/results.js",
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

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Usuwa tylko poprzednie wersje własnej kopii – inne aplikacje pod tą samą domeną (np. *.github.io) zostają nietknięte
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('analiza-krwi-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Najpierw sieć, kopia tylko przy braku połączenia
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }).then((r) => {
    if (r) return r;
    // Strona startowa tylko dla otwierania strony; brakujący plik (obraz, skrypt, styl) – zwykły błąd sieci, bez podmiany na HTML
    return req.mode === 'navigate' ? c.match('./') : Response.error();
  }))));
});
