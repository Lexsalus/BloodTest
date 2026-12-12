// Warianty wyglądu opisanych komórek: retikulocyt, limfocyt, monocyt oraz granulocyty (neutrofil, eozynofil, bazofil).
// Tworzone po całej scenie (main.js), więc nie zmieniają kolejności liczb losowych tła.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { R } from './random.js';
import { randomBlobs, blobHeight, wbcGeometry, rbcMaterial } from './cells.js';

// RETIKULOCYT – młoda krwinka czerwona: nieco większa, płytsze i mniej wyraźne wgłębienie, nieregularny, „grudkowaty” zarys
function retGeometry() {
  const Rr = 4.3, S = 2.25;
  const f = (p) => Math.sqrt(Math.max(0, 1 - p * p)) * (0.5 + 1.2 * p * p - .85 * p ** 4) * S;
  const pts = [];
  for (let i = 0; i <= 40; i++) { const p = Math.sin(i / 40 * Math.PI / 2); pts.push(new THREE.Vector2(Math.max(p * Rr, 0.0001), f(p))); }
  for (let i = 39; i >= 0; i--) { const p = Math.sin(i / 40 * Math.PI / 2); pts.push(new THREE.Vector2(Math.max(p * Rr, 0.0001), -f(p))); }
  pts.reverse();
  let g = new THREE.LatheGeometry(pts, 72);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-3); // szew obrotu zszyty – bez widocznej krawędzi po przeliczeniu normalnych
  const p = g.attributes.position, v = new THREE.Vector3(), d = new THREE.Vector3();
  const B = randomBlobs(12, .35, .6, -.12, .16);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); d.copy(v).normalize();
    v.multiplyScalar(1 + blobHeight(d, B)); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  g.userData.closed = true;
  return g;
}

// Fałdy błony: łuki przez losowy punkt c (kierunek n), długość kątowa L, wysokość a; wd – szerokość grzbietu.
// h0 – wysokość, do której dodawane są fałdy (kolejność dodawania jak w osobnej pętli – geometria bez zmian)
const foldsOf = (n, L, a) => Array.from({ length: n }, () => {
  const c = new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize();
  return [c, new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).cross(c).normalize(), R(L[0], L[1]), R(a[0], a[1])];
});
const foldHeight = (v, F, wd, h0 = 0) => {
  let h = h0;
  for (const [c, n, L, a] of F) { const dc = v.dot(c); if (dc < .5) continue; h += a * Math.exp(-((v.dot(n) / wd) ** 2)) * Math.exp(-((Math.acos(Math.min(1, dc)) / L) ** 2)); }
  return h;
};

// Warianty wyglądu opisanych komórek (tworzone po całej scenie – nie zmieniają układu tła)
export function createVariants(cells) {
  // LIMFOCYT – mniejszy, okrągły, gęsto pokryty krótkimi mikrokosmkami
  const lym = wbcGeometry(3.9, 1400, { w: [.03, .05], a: [.06, .11], max: .15, lo: 0x55569a, hi: 0xd6d8f6 });
  // MONOCYT – największy, nieregularny zarys, falbaniaste fałdy błony i mniej wypustek
  const lowB = randomBlobs(7, .6, 1, -.07, .07);
  const folds = foldsOf(16, [.35, .7], [.08, .14]);
  const mon = wbcGeometry(6.3, 260, { w: [.05, .09], a: [.04, .09], max: .12, lo: 0x645a92, hi: 0xddd6f2,
    extra: (v) => foldHeight(v, folds, .06, blobHeight(v, lowB)) });
  // Retikulocyt: lekko fioletowy odcień – umowny, nawiązuje do barwienia rozmazu (polichromazja)
  const retMat = rbcMaterial(0x8e0c2c, cells.rbcBump);
  retMat.bumpMap.anisotropy = cells.rbcMat.bumpMap.anisotropy;
  return {
    c1: [{ k: 'rbc', name: 'Dojrzały', tip: 'Dojrzały erytrocyt – dwuwklęsły krążek bez jądra, ok. 7,5 µm', geo: cells.rbcGeo, mat: cells.rbcMat },
      { k: 'ret', name: 'Retikulocyt', tip: 'Retikulocyt – młoda krwinka czerwona (0,5–2,5% erytrocytów): nieco większa, z płytszym wgłębieniem i nieregularnym zarysem', geo: retGeometry(), mat: retMat, zr: 4.8 }],
    c2: [{ k: 'wbc', name: 'Ogólny', hidden: true, geo: cells.wbcG[0], mat: cells.wbcMat },
      { k: 'lym', name: 'Limfocyt', tip: 'Limfocyt (ponowne kliknięcie – model ogólny) – mały (ok. 7–10 µm), okrągły, gęsto pokryty krótkimi mikrokosmkami', geo: lym, mat: cells.wbcMat, zr: 4.4, rad: 6 },
      { k: 'mon', name: 'Monocyt', tip: 'Monocyt (ponowne kliknięcie – model ogólny) – największy leukocyt (ok. 15–20 µm), o nieregularnym zarysie i fałdach błony', geo: mon, mat: cells.wbcMat, zr: 7.8, rad: 10 }],
  };
}

export function createGranulocytes(cells) {
  // NEUTROFIL – liczne krótkie fałdy (grzebienie) błony i nieliczne wypustki
  const nF = foldsOf(46, [.25, .5], [.07, .12]);
  const neu = wbcGeometry(5.3, 150, { w: [.05, .08], a: [.03, .07], max: .1, lo: 0x5f5490, hi: 0xddd6f2, extra: (v) => foldHeight(v, nF, .06) });
  // EOZYNOFIL – większy, gładszy, z płaskimi wybrzuszeniami ziarnistości; umowny cieplejszy odcień (eozyna)
  const eF = foldsOf(14, [.3, .55], [.04, .07]);
  const eos = wbcGeometry(6, 110, { w: [.1, .18], a: [.04, .08], max: .11, lo: 0x6e4f7c, hi: 0xf0d8e6, extra: (v) => foldHeight(v, eF, .06) });
  // BAZOFIL – grudkowata powierzchnia od dużych ziarnistości; umowny chłodniejszy odcień
  const bas = wbcGeometry(5.4, 260, { w: [.08, .13], a: [.06, .12], max: .2, lo: 0x4e4a92, hi: 0xcfc8f2 });
  return [
    { k: 'neu', name: 'Neutrofil', tip: 'Neutrofil (ponowne kliknięcie – model ogólny) – najliczniejszy leukocyt (ok. 10–12 µm), z fałdami błony', geo: neu, mat: cells.wbcMat, zr: 5.7 },
    { k: 'eos', name: 'Eozynofil', tip: 'Eozynofil (ponowne kliknięcie – model ogólny) – ok. 12–17 µm, gładszy, z wybrzuszeniami ziarnistości; odcień umowny', geo: eos, mat: cells.wbcMat, zr: 6.4, rad: 9 },
    { k: 'bas', name: 'Bazofil', tip: 'Bazofil (ponowne kliknięcie – model ogólny) – ok. 10–14 µm, grudkowaty od dużych ziarnistości; odcień umowny', geo: bas, mat: cells.wbcMat, zr: 5.9 },
  ];
}
