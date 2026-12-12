// Punkt wejścia sceny 3D: renderer, światła, opisane komórki, post-processing, pętla.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createCells, createVariants, createGranulocytes } from './scene/cells.js';
import { createFlow } from './scene/flow.js';
import { createPlasma } from './scene/plasma.js';
import { createProteins, createPlasmaModels } from './scene/proteins.js';
import { createFisheyePass } from './scene/fisheye.js';
import { createCuller } from './scene/cull.js';
import { createClot } from './scene/clot.js';
import { createCallouts } from './scene/callouts.js';
import { createZoom, DEFAULT_FOCUS } from './scene/zoom.js';
import { createGlossaryThumbs } from './scene/glossary-thumbs.js';

// Postęp na ekranie startowym; tick() oddaje klatkę, żeby pasek zdążył się odświeżyć
const progress = (p, label, err) => window.splashProgress && window.splashProgress(p, label, err);
const tick = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
progress(20, 'Uruchamianie sceny…');
await tick();

const view = document.getElementById('view');

// Telefony i tablety: mniej komórek i drobinek, niższa rozdzielczość renderu
const LOW = matchMedia('(max-width:700px), (pointer:coarse)').matches;

// Renderer
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
catch (e) { window.sceneFailed('Ta przeglądarka nie obsługuje WebGL – animacja 3D jest niedostępna.'); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, LOW ? 1.25 : 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
view.prepend(renderer.domElement);

// Scena, mgła, oświetlenie środowiskowe
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2a0407);
scene.fog = new THREE.FogExp2(0x3a0609, 0.0105);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.3;
const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 400);
const culler = createCuller(camera); // pomijanie sztuk tła poza kadrem

// Światła
scene.add(new THREE.HemisphereLight(0xff6a5a, 0x200003, 0.45));
const key = new THREE.DirectionalLight(0xfff1e6, 2.6); key.position.set(-30, 40, 30); scene.add(key);
const rim = new THREE.DirectionalLight(0xff5a3a, 1.6); rim.position.set(40, -10, -40); scene.add(rim);
const gold = new THREE.PointLight(0xffb030, 900, 90, 1.6); gold.position.set(-6, -14, -30); scene.add(gold);
const cool = new THREE.PointLight(0xb7a0ff, 90, 60, 1.8); cool.position.set(35, 25, -20); scene.add(cool);

// Komórki (kolejność tworzenia ma znaczenie – ustala sekwencję liczb losowych)
progress(30, 'Budowanie krwinek…');
await tick();
const cells = createCells();
// Filtrowanie anizotropowe: relief krwinek ostry także pod ostrym kątem patrzenia
cells.rbcMat.bumpMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
progress(60, 'Rozmieszczanie komórek i osocza…');
await tick();

// Opisane komórki. ndc = docelowe miejsce na ekranie (-1..1), dist = odległość od kamery.
const featured = [
  { id: 'c1', mesh: new THREE.Mesh(cells.rbcGeo, cells.rbcMat), ndc: [-.12, .44], dist: 28, rad: 5, rot: [1.05, .3, -.55], spin: .12 },
  { id: 'c2', mesh: new THREE.Mesh(cells.wbcG[0], cells.wbcMat), ndc: [.33, .32], dist: 46, rad: 8, rot: [0, 0, 0], spin: .08 },
  { id: 'c3', mesh: new THREE.Mesh(cells.pltG, cells.pltMat), ndc: [.34, -.3], dist: 30, rad: 3.5, rot: [.4, .2, 0], spin: .25, s: 1.15, ndcSmall: [.3, -.4] },
  { id: 'c4', mesh: null, ndc: [-.16, -.74], ndcSmall: [-.05, -.5], dist: 30, rad: 2, rot: [0, 0, 0], spin: 0 },
];
featured.forEach((o, i) => {
  o.home = new THREE.Vector3(); o.pos = new THREE.Vector3(); o.ph = i * 1.7; o.rad0 = o.rad;
  if (o.mesh) { if (o.s) o.mesh.scale.setScalar(o.s); scene.add(o.mesh); }
});

const flow = createFlow(scene, cells, LOW ? { rbc: 170, plt: 70, wbc: 4 } : undefined);
const plasma = createPlasma(scene, LOW ? 1300 : 2200);
featured[3].mesh = plasma.glow;
// Białka osocza w tle (tworzone po reszcie sceny – układ komórek bez zmian)
const proteins = createProteins(scene, LOW ? { alb: 90, glob: 60, fib: 16 } : undefined);
// Warianty wyglądu (limfocyt, monocyt, retikulocyt) i trzy modele białek w przybliżonym osoczu
const variants = createVariants(cells);
const plasmaModels = createPlasmaModels(scene, proteins.kinds);
plasmaModels.items.forEach((o) => { o.hide = true; o.parent = featured[3]; });
variants.c2.push(...createGranulocytes(cells)); // po modelach białek – ich kształt bez zmian
const clot = createClot(scene, cells, featured[2]); // krzepnięcie przy przybliżonym trombocycie
progress(75, 'Przygotowywanie oświetlenia i efektów…');
await tick();

// Post-processing: głębia ostrości + bloom
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: DEFAULT_FOCUS, aperture: .00011, maxblur: .009 });
composer.addPass(bokeh);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), .5, .6, .86));
const fisheye = createFisheyePass(); // „rybie oko” przy przybliżeniu osocza
composer.addPass(fisheye);
composer.addPass(new OutputPass());

// Rozmiar widoku, pozycje opisanych komórek, podziałka µm
const camBase = new THREE.Vector3(0, 0, 0);
let dirty = true; // wymuszenie narysowania klatki (np. po zmianie rozmiaru) – ważne w pauzie
const SMALL = matchMedia('(max-width:700px)'); // na wąskim ekranie część celów odnośników leży gdzie indziej
const linesEl = document.getElementById('lines');
function layout() {
  const w = view.clientWidth, h = view.clientHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h;
  fisheye.uniforms.aspect.value = w / h;
  camera.position.copy(camBase); camera.lookAt(0, 0, -1);
  camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  for (const o of featured) {
    const n = SMALL.matches && o.ndcSmall ? o.ndcSmall : o.ndc;
    const v = new THREE.Vector3(n[0], n[1], .5).unproject(camera).sub(camera.position).normalize();
    o.home.copy(camera.position).addScaledVector(v, o.dist);
  }
  plasma.resize(renderer.getPixelRatio(), h);
  // 1 jednostka sceny = 1 µm; podziałka liczona dla odległości opisanego erytrocytu
  // Długość belki: największa z 10 / 5 / 2 / 1 µm, która mieści się w 35% szerokości – etykiety zawsze zgodne z długością
  const pxPerUm = h / (2 * featured[0].dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const len = [10, 5, 2, 1].find((u) => u * pxPerUm <= w * .35) || 1, k = pxPerUm, bar = document.getElementById('bar');
  bar.style.width = len * k + 'px';
  bar.dataset.tip = `Podziałka ${len} µm – liczona dla odległości opisanego erytrocytu`;
  bar.innerHTML = `<s></s>${[0, len / 2, len].map((u) => `<i style="left:${u * k - 1}px"></i><em style="left:${u * k}px">${u === 0 ? '0' : String(u).replace('.', ',') + ' µm'}</em>`).join('')}`;
  dirty = true;
  linesEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
}
new ResizeObserver(layout).observe(view);
layout();

// Paralaksa myszy w całym oknie (położenie względem środka widoku, ograniczone do -1..1).
// Kamera dąży do celu płynnie; po wyjściu kursora z okna cel wraca na środek.
// Przy systemowym „ogranicz ruch” kamera nie reaguje na sam ruch kursora (zostaje celowe przybliżenie po kliknięciu).
const mouse = new THREE.Vector2(), mouseTarget = new THREE.Vector2();
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp1 = (x) => Math.max(-1, Math.min(1, x));
addEventListener('pointermove', (e) => {
  if (reduceMotion.matches) return;
  const r = view.getBoundingClientRect();
  mouseTarget.set(clamp1((e.clientX - r.left) / r.width * 2 - 1), clamp1((e.clientY - r.top) / r.height * 2 - 1));
});
document.documentElement.addEventListener('mouseleave', () => mouseTarget.set(0, 0));
addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') mouseTarget.set(0, 0); }); // po zdjęciu palca
addEventListener('blur', () => mouseTarget.set(0, 0));

const drawCallouts = createCallouts(view, linesEl, featured);
const drawProteinCallouts = createCallouts(view, linesEl, plasmaModels.items);
const backBtn = document.getElementById('back');
const vsw = document.getElementById('vsw');
const zoom = createZoom({ canvas: renderer.domElement, camera, featured, extra: plasmaModels.items, onChange: (z) => { backBtn.hidden = !z; view.classList.toggle('zoomed', !!z); showVariants(z); } });

// Przełącznik wyglądu przybliżonej komórki (erytrocyt ↔ retikulocyt; leukocyt ogólny ↔ limfocyt ↔ monocyt).
// Wybrany wygląd zostaje także po powrocie do widoku ogólnego.
const chosen = { c1: 0, c2: 0 };
// Osocze i białka: styl trzech modeli – kulki (poglądowy) albo wstążki z eksperymentalnych struktur (RCSB PDB)
const PLASMA = ['c4', 'c5', 'c6', 'c7'];
const STYLES = [{ k: 'kulki', name: 'Kulki', tip: 'Model poglądowy z kulek' },
  { k: 'wstazki', name: 'Wstążki (PDB)', tip: 'Model wstążkowy z eksperymentalnych struktur RCSB PDB (albumina 1AO6, IgG1 1HZH, fibrynogen 3GHG): helisy jako spirale, kartki β jako strzałki' }];
let style = 0;
// Leukocyt: bez przycisku „ogólny” – ponowne kliknięcie wybranego wariantu wraca do modelu ogólnego.
function showVariants(z) {
  if (!z || z.id !== 'c3') clot.stop();
  if (z && z.id === 'c3') { // trombocyt: przycisk animacji krzepnięcia
    vsw.hidden = false; vsw.dataset.id = 'c3';
    vsw.innerHTML = `<button type="button" data-i="clot" data-tip="Animacja krzepnięcia: aktywacja płytki, nici fibryny i erytrocyty wyłapane w skrzep">${clot.active() ? 'Powtórz krzepnięcie' : 'Pokaż krzepnięcie'}</button>`;
    placeVariants(); return;
  }
  const plasma = z && PLASMA.includes(z.id), list = plasma ? STYLES : z && variants[z.id], cur = plasma ? style : z && chosen[z.id];
  vsw.hidden = !list;
  if (!list) return;
  vsw.innerHTML = list.map((v, i) => v.hidden ? '' : `<button type="button" data-i="${i}" aria-pressed="${i === cur}" data-tip="${v.tip}">${v.name}</button>`).join('');
  vsw.dataset.id = plasma ? 'c4' : z.id; // przy osoczu i białkach – pod ramką osocza
  placeVariants();
}
// Pod ramką opisu przybliżonej komórki, wyśrodkowany (w granicach widoku)
function placeVariants() {
  if (vsw.hidden) return;
  const vr = view.getBoundingClientRect(), b = document.getElementById(vsw.dataset.id).getBoundingClientRect(), w = vsw.offsetWidth;
  const x = Math.max(8, Math.min(b.left - vr.left + b.width / 2 - w / 2, vr.width - w - 8));
  let y = b.bottom - vr.top + 8;
  if (y + vsw.offsetHeight > vr.height - 8) y = b.top - vr.top - vsw.offsetHeight - 8; // brak miejsca pod ramką – nad nią
  vsw.style.left = x + 'px'; vsw.style.top = y + 'px';
}
new ResizeObserver(placeVariants).observe(view);
vsw.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]'); if (!b) return;
  if (b.dataset.i === 'clot') { clot.stop(); clot.start(); b.textContent = 'Powtórz krzepnięcie'; dirty = true; placeVariants(); return; }
  if (vsw.dataset.id === 'c4') { // styl modeli białek
    style = +b.dataset.i; plasmaModels.setStyle(STYLES[style].k); dirty = true;
    vsw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    return;
  }
  const id = vsw.dataset.id, list = variants[id], def = list.findIndex((v) => v.hidden);
  let i = +b.dataset.i;
  if (i === chosen[id] && def >= 0) i = def; // odznaczenie – powrót do modelu ogólnego
  const v = list[i], o = featured.find((f) => f.id === id);
  chosen[id] = i; o.mesh.geometry = v.geo; o.mesh.material = v.mat; dirty = true;
  o.zr = v.zr; o.rad = v.rad || o.rad0; // odległość kamery i strefa omijania przez tło zależą od rozmiaru wariantu
  vsw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.i === i));
});
// Podpisy erytrocytu, leukocytu, trombocytu, osocza i białek przybliżają swój element (mysz i klawiatura)
for (const o of [...featured, ...plasmaModels.items]) {
  const el = document.getElementById(o.id);
  el.tabIndex = 0; el.setAttribute('role', 'button');
  el.setAttribute('aria-label', 'Przybliż: ' + el.querySelector('b').textContent.toLowerCase());
  el.addEventListener('click', () => zoom.zoomTo(o.id));
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoom.zoomTo(o.id); } });
}
backBtn.addEventListener('click', () => zoom.reset());
const renderThumbs = createGlossaryThumbs(document.getElementById('gl'), cells, variants,
  plasmaModels.items.map((o, i) => ({ geo: o.mesh.geometry, mat: proteins.kinds[i].mat, ribbon: () => plasmaModels.ribbon(i) }))); // jaśniejszy materiał z tła – miniatury nie mają złotego światła osocza

// Scena wg wpisanych wyników: liczba erytrocytów, leukocytów i płytek tła proporcjonalna do wyniku / środka normy
const resBtn = document.getElementById('resScene');
const MID = { rbc: { k: 4.35, m: 4.8 }, wbc: 7, plt: 275 }; // środki zakresów z normy.js
const clampK = (x) => Math.max(.15, Math.min(3, x));
document.addEventListener('wyniki', (e) => {
  const d = e.detail, k = {};
  if (d) {
    if (d.rbc) k.rbc = clampK(d.rbc / MID.rbc[d.sex]);
    if (d.wbc) k.wbc = clampK(d.wbc / MID.wbc);
    if (d.plt) k.plt = clampK(d.plt / MID.plt);
  }
  flow.setDensity(k); dirty = true;
  resBtn.hidden = !d; view.classList.toggle('res-on', !!d);
});
resBtn.addEventListener('click', () => { flow.setDensity({}); resBtn.hidden = true; view.classList.remove('res-on'); dirty = true; });

// Pauza: przycisk w prawym górnym rogu; przy systemowym „ogranicz ruch” animacja startuje wstrzymana
const pauseBtn = document.getElementById('pause');
let paused = reduceMotion.matches;
function setPaused(on) {
  paused = on; dirty = true;
  pauseBtn.setAttribute('aria-pressed', on);
  pauseBtn.dataset.tip = on ? 'Wznów animację' : 'Wstrzymaj animację';
  pauseBtn.setAttribute('aria-label', pauseBtn.dataset.tip);
}
pauseBtn.addEventListener('click', () => setPaused(!paused));
reduceMotion.addEventListener('change', () => { setPaused(reduceMotion.matches); if (reduceMotion.matches) mouseTarget.set(0, 0); });
setPaused(paused);
pauseBtn.hidden = false; // przycisk pokazywany dopiero, gdy scena działa

// Pętla
const clock = new THREE.Clock(), camPos = new THREE.Vector3(), look = new THREE.Vector3();
let T = 0, lastKey = '', plasmaF = 0;
// Przy przybliżeniu komórki tła i białka omijają też korytarz kamera → cel (kula na środku odcinka), żeby nic nie zasłoniło celu
const corridor = { pos: new THREE.Vector3(), rad: 0 }, avoid = [...featured, corridor];
const FISH = .5; // siła „rybiego oka” (środek kadru powiększony 2×)
function frame() {
  const raw = Math.min(clock.getDelta(), .05), dt = paused ? 0 : raw; // w pauzie czas sceny stoi
  T += dt;

  mouse.lerp(mouseTarget, 1 - Math.exp(-raw * 2.5)); // płynne dochodzenie (≈ 0,4 s), niezależne od liczby klatek
  camPos.set(camBase.x + Math.sin(T * .13) * .8 + mouse.x * 1.2, camBase.y + Math.sin(T * .17) * .5 - mouse.y * .8, camBase.z);
  look.set(mouse.x * 1.5, -mouse.y, -40);
  bokeh.uniforms.focus.value = zoom.apply(raw, camPos, look); // przybliżanie działa także w pauzie
  camera.position.copy(camPos); camera.lookAt(look);
  culler.update();
  // Osocze: „rybie oko” i trzy modele białek narastają razem z przybliżeniem (płynnie także przy przejściu do innego celu)
  const zi = zoom.info();
  plasmaF += ((['c4', 'c5', 'c6', 'c7'].includes(zi.id) ? zi.e : 0) - plasmaF) * (1 - Math.exp(-raw * 4));
  if (plasmaF < .002) plasmaF = 0;
  fisheye.uniforms.s.value = FISH * plasmaF; fisheye.enabled = plasmaF > 0;

  for (const o of featured) {
    o.pos.copy(o.home);
    o.pos.x += Math.sin(T * .5 + o.ph) * .45; o.pos.y += Math.sin(T * .37 + o.ph * 2) * .35; o.pos.z += Math.cos(T * .3 + o.ph) * .4;
    if (o.mesh) { o.mesh.position.copy(o.pos); o.mesh.rotation.set(o.rot[0] + Math.sin(T * .3 + o.ph) * .12, o.rot[1] + T * o.spin, o.rot[2] + Math.cos(T * .25) * .08); }
  }
  const zc = zoom.info();
  corridor.pos.copy(camera.position).lerp(look, .5);
  corridor.rad = zc.id && zc.e > 0 ? camera.position.distanceTo(look) * .5 * zc.e - 3 : -999;
  flow.update(dt, T, avoid, culler.sees);
  plasma.update(T);
  proteins.update(dt, T, avoid, culler.sees);
  clot.update(dt);
  plasmaModels.update(T, featured[3].pos, plasmaF);
  // Przybliżone osocze: ramki erytrocytu, leukocytu i trombocytu zastępują ramki albuminy, globulin i fibrynogenu
  const pz = plasmaF > .5;
  if (pz !== view.classList.contains('pz')) {
    view.classList.toggle('pz', pz); dirty = true;
    for (let i = 0; i < 3; i++) { featured[i].hide = pz; plasmaModels.items[i].hide = !pz; }
  }
  gold.intensity = 900 + Math.sin(T * 1.3) * 120;

  // W pauzie klatka jest rysowana tylko, gdy coś się zmieniło (kamera, ostrość, rozmiar)
  const key = paused ? [camPos.x, camPos.y, look.x, look.y, camPos.z, bokeh.uniforms.focus.value, plasmaF].map((v) => v.toFixed(4)).join() : '';
  if (!paused || dirty || key !== lastKey) {
    composer.render();
    drawCallouts(camera, fisheye.uniforms.s.value);
    drawProteinCallouts(camera, fisheye.uniforms.s.value);
    lastKey = key; dirty = false;
  }
  renderThumbs(T);
  requestAnimationFrame(frame);
}
// Kompilacja shaderów przed startem, żeby pierwsza klatka nie zacinała
progress(88, 'Kompilowanie shaderów…');
await tick();
renderer.compile(scene, camera);
progress(97, 'Pierwsza klatka…');
await tick();
frame();
progress(100, 'Gotowe');
setTimeout(window.hideSplash, Math.max(350, 2500 - performance.now())); // ekran widoczny min. ~2,5 s od wejścia, żeby dało się przeczytać wskazówkę
