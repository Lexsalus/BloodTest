// Geometrie i materiały PBR komórek krwi.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { R } from './random.js';
import { noiseTex } from './textures.js';

// ERYTROCYT – dwuwklęsły krążek, profil wg równania Evansa–Funga, obrócony (LatheGeometry)
function rbcGeometry() {
  const Rr = 3.9, S = 2.15;
  const f = (p) => Math.sqrt(Math.max(0, 1 - p * p)) * (0.207 + 2.003 * p * p - 1.123 * p ** 4) * S;
  const pts = [];
  for (let i = 0; i <= 40; i++) { const p = Math.sin(i / 40 * Math.PI / 2); pts.push(new THREE.Vector2(Math.max(p * Rr, 0.0001), f(p))); }
  for (let i = 39; i >= 0; i--) { const p = Math.sin(i / 40 * Math.PI / 2); pts.push(new THREE.Vector2(Math.max(p * Rr, 0.0001), -f(p))); }
  // Profil idzie od dołu do góry, żeby ściany były zwrócone na zewnątrz (odwrotna kolejność budowała krwinkę na lewą stronę)
  pts.reverse();
  const g = new THREE.LatheGeometry(pts, 72);
  g.userData.closed = true; // bryła zamknięta (dla doktora modeli)
  return g;
}

// Losowe „guzki” na kuli: [kierunek, szerokość kątowa, wysokość]
function randomBlobs(n, wMin, wMax, aMin, aMax) {
  const B = [];
  for (let i = 0; i < n; i++) B.push([new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(), R(wMin, wMax), R(aMin, aMax)]);
  return B;
}
// Suma gaussowskich guzków w kierunku v; minDot pomija odległe guzki (przyspieszenie)
function blobHeight(v, B, minDot = -1) {
  let h = 0;
  for (const [d, w, a] of B) { const dt = v.dot(d); if (dt < minDot) continue; h += a * Math.exp(-((Math.acos(Math.min(1, dt)) / w) ** 2)); }
  return h;
}
// Wysokości guzków dla wszystkich wierzchołków naraz (wynik ten sam co blobHeight(v, B, minDot) dla każdego wierzchołka).
// Guzki dodawane w tej samej kolejności, ale każdy tylko do wierzchołków w swoim zasięgu – znalezionych w siatce
// przestrzennej (komórka 0,45 ≥ odległość cięciwy dla minDot = 0,9), zamiast sprawdzania wszystkich par.
function blobHeights(p, B, minDot) {
  const n = p.count, N = new Float64Array(n * 3), H = new Float64Array(n), S = .45, G = 5, cells = new Map();
  const key = (x, y, z) => (x * G + y) * G + z, cell = (c) => Math.min(G - 1, Math.floor((c + 1) / S));
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), inv = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
    const nx = x * inv, ny = y * inv, nz = z * inv; N[i * 3] = nx; N[i * 3 + 1] = ny; N[i * 3 + 2] = nz;
    const k = key(cell(nx), cell(ny), cell(nz)); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(i);
  }
  for (const [d, w, a] of B) {
    const cx = cell(d.x), cy = cell(d.y), cz = cell(d.z);
    for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (let z = cz - 1; z <= cz + 1; z++) {
      const l = cells.get(key(x, y, z)); if (!l || x < 0 || y < 0 || z < 0 || x >= G || y >= G || z >= G) continue;
      for (const i of l) {
        const dt = N[i * 3] * d.x + N[i * 3 + 1] * d.y + N[i * 3 + 2] * d.z; if (dt < minDot) continue;
        H[i] += a * Math.exp(-((Math.acos(Math.min(1, dt)) / w) ** 2));
      }
    }
  }
  return H;
}
// Ikosfera bazowa leukocytów liczona raz (kolejne bryły dostają kopię)
let icoBase = null;
const ico48 = () => (icoBase || (icoBase = mergeVertices(new THREE.IcosahedronGeometry(1, 48)))).clone();

// Kolory wierzchołków, normalne, znacznik bryły zamkniętej (dla doktora modeli)
function finishBlobby(g, col) {
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  g.userData.closed = true;
  return g;
}

// LEUKOCYT – kula z setkami drobnych wypustek; kolor wierzchołków przyciemnia zagłębienia.
// o: szerokość i wysokość wypustek, kolory, dodatkowa funkcja kształtu (extra) – używane przez warianty
function wbcGeometry(r, nb, o = {}) {
  const { w = [.05, .1], a = [.05, .11], max = .16, lo = 0x6a5d96, hi = 0xd8d2f0, extra = null, ripple = 0 } = o; // ripple: regularne falowanie – na gładszych fragmentach widoczne jako kratka, domyślnie wyłączone
  const g = ico48();
  const p = g.attributes.position, v = new THREE.Vector3();
  const B = randomBlobs(nb, w[0], w[1], a[0], a[1]), HB = blobHeights(p, B, .9);
  const col = new Float32Array(p.count * 3), cLo = new THREE.Color(lo), cHi = new THREE.Color(hi), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let h = Math.min(HB[i], max);
    h += ripple * Math.sin(v.x * 41 + v.y * 13) * Math.sin(v.y * 37 - v.z * 19) * Math.sin(v.z * 29 + v.x * 7);
    const e = extra ? extra(v) : 0;
    c.copy(cLo).lerp(cHi, Math.max(0, Math.min(1, .35 + .65 * (h + e * .6) / .13))); col.set([c.r, c.g, c.b], i * 3);
    v.multiplyScalar(r * (1 + h + e)); p.setXYZ(i, v.x, v.y, v.z);
  }
  return finishBlobby(g, col);
}

// TROMBOCYT – spłaszczona płytka z kilkunastoma wypustkami
function pltGeometry() {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 6));
  const p = g.attributes.position, v = new THREE.Vector3();
  const B = randomBlobs(Math.floor(R(9, 15)), .13, .22, .9, 1.8);
  const col = new Float32Array(p.count * 3), lo = new THREE.Color(0x6a2a9a), hi = new THREE.Color(0xe0a8ff), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const h = blobHeight(v, B);
    c.copy(lo).lerp(hi, Math.min(1, h / 1.2)); col.set([c.r, c.g, c.b], i * 3);
    v.multiplyScalar(1 + h); v.y *= .7; p.setXYZ(i, v.x, v.y, v.z);
  }
  return finishBlobby(g, col);
}

// Relief w rzucie trójpłaszczyznowym (triplanar): wzór rzutowany z trzech osi w układzie bryły i mieszany wg kierunku
// powierzchni – bez współrzędnych UV, więc nie rozciąga się na zaokrąglonym boku ani nie ściska we wgłębieniu.
// Podmienia funkcję wysokości (dHdxy_fwd) ze standardowego bump mappingu three.js; reszta oświetlenia bez zmian.
const TRI_SCALE = 0.23; // powtórzenia wzoru na jednostkę (≈ 1 kafel na 4,3 µm)
function triplanarBump(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTriP;\nvarying vec3 vTriN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTriP = position;\nvTriN = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTriP;\nvarying vec3 vTriN;')
      .replace('#include <bumpmap_pars_fragment>', THREE.ShaderChunk.bumpmap_pars_fragment.replace(
        /vec2 dHdxy_fwd\(\) \{[\s\S]*?return vec2\( dBx, dBy \);\s*\}/,
        `float triH(vec3 p) {
          vec3 w = pow(abs(normalize(vTriN)), vec3(4.0)); w /= (w.x + w.y + w.z);
          p *= ${TRI_SCALE.toFixed(3)};
          return w.x * texture2D(bumpMap, p.zy).x + w.y * texture2D(bumpMap, p.xz).x + w.z * texture2D(bumpMap, p.xy).x;
        }
        vec2 dHdxy_fwd() {
          float h = triH(vTriP);
          return bumpScale * vec2(triH(vTriP + dFdx(vTriP)) - h, triH(vTriP + dFdy(vTriP)) - h);
        }`));
  };
  mat.customProgramCacheKey = () => 'triplanar-bump';
  return mat;
}

const rbcMaterial = (color, bump) => triplanarBump(new THREE.MeshPhysicalMaterial({ color, roughness: .4, metalness: 0, clearcoat: .5, clearcoatRoughness: .35, sheen: .7, sheenColor: new THREE.Color(0xff3020), sheenRoughness: .5, emissive: 0x1a0002, bumpMap: bump, bumpScale: 1.6 }));

export function createCells() {
  const rbcBump = noiseTex(512, 2600, 14);
  const rbcGeo = rbcGeometry();
  const rbcMat = rbcMaterial(0x9c0a12, rbcBump);
  const wbcMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, clearcoat: .3, clearcoatRoughness: .6, sheen: 1, sheenColor: new THREE.Color(0x9a88e0), sheenRoughness: .5, emissive: 0x0c0a18 });
  const wbcG = [wbcGeometry(5.2, 650), wbcGeometry(5.2, 750)];
  const pltMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .6, sheen: 1, sheenColor: new THREE.Color(0xd090ff), emissive: 0x4a1470, emissiveIntensity: .9 });
  const pltG = pltGeometry();
  return { rbcGeo, rbcMat, rbcBump, wbcG, wbcMat, pltG, pltMat };
}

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

// Warianty wyglądu opisanych komórek (tworzone po całej scenie – nie zmieniają układu tła)
export function createVariants(cells) {
  // LIMFOCYT – mniejszy, okrągły, gęsto pokryty krótkimi mikrokosmkami
  const lym = wbcGeometry(3.9, 1400, { w: [.03, .05], a: [.06, .11], max: .15, lo: 0x55569a, hi: 0xd6d8f6 });
  // MONOCYT – największy, nieregularny zarys, falbaniaste fałdy błony i mniej wypustek
  const lowB = randomBlobs(7, .6, 1, -.07, .07);
  const folds = Array.from({ length: 16 }, () => {
    const c = new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize();
    const n = new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).cross(c).normalize(); // fałd biegnie łukiem przez punkt c
    return [c, n, R(.35, .7), R(.08, .14)];
  });
  const mon = wbcGeometry(6.3, 260, {
    w: [.05, .09], a: [.04, .09], max: .12, lo: 0x645a92, hi: 0xddd6f2, ripple: 0,
    extra: (v) => {
      let h = blobHeight(v, lowB);
      for (const [c, n, L, a] of folds) {
        const dc = v.dot(c); if (dc < .5) continue;
        h += a * Math.exp(-((v.dot(n) / .06) ** 2)) * Math.exp(-((Math.acos(Math.min(1, dc)) / L) ** 2));
      }
      return h;
    },
  });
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

// Granulocyty – tworzone po wszystkich innych obiektach sceny (kolejność liczb losowych reszty bez zmian)
const foldsOf = (n, L, a) => Array.from({ length: n }, () => {
  const c = new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize();
  return [c, new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).cross(c).normalize(), R(L[0], L[1]), R(a[0], a[1])];
});
const foldHeight = (v, F, wd) => {
  let h = 0;
  for (const [c, n, L, a] of F) { const dc = v.dot(c); if (dc < .5) continue; h += a * Math.exp(-((v.dot(n) / wd) ** 2)) * Math.exp(-((Math.acos(Math.min(1, dc)) / L) ** 2)); }
  return h;
};
export function createGranulocytes(cells) {
  // NEUTROFIL – liczne krótkie fałdy (grzebienie) błony i nieliczne wypustki
  const nF = foldsOf(46, [.25, .5], [.07, .12]);
  const neu = wbcGeometry(5.3, 150, { w: [.05, .08], a: [.03, .07], max: .1, lo: 0x5f5490, hi: 0xddd6f2, ripple: 0, extra: (v) => foldHeight(v, nF, .06) });
  // EOZYNOFIL – większy, gładszy, z płaskimi wybrzuszeniami ziarnistości; umowny cieplejszy odcień (eozyna)
  const eF = foldsOf(14, [.3, .55], [.04, .07]);
  const eos = wbcGeometry(6, 110, { w: [.1, .18], a: [.04, .08], max: .11, lo: 0x6e4f7c, hi: 0xf0d8e6, ripple: 0, extra: (v) => foldHeight(v, eF, .06) });
  // BAZOFIL – grudkowata powierzchnia od dużych ziarnistości; umowny chłodniejszy odcień
  const bas = wbcGeometry(5.4, 260, { w: [.08, .13], a: [.06, .12], max: .2, lo: 0x4e4a92, hi: 0xcfc8f2, ripple: 0 });
  return [
    { k: 'neu', name: 'Neutrofil', tip: 'Neutrofil (ponowne kliknięcie – model ogólny) – najliczniejszy leukocyt (ok. 10–12 µm), z fałdami błony', geo: neu, mat: cells.wbcMat, zr: 5.7 },
    { k: 'eos', name: 'Eozynofil', tip: 'Eozynofil (ponowne kliknięcie – model ogólny) – ok. 12–17 µm, gładszy, z wybrzuszeniami ziarnistości; odcień umowny', geo: eos, mat: cells.wbcMat, zr: 6.4, rad: 9 },
    { k: 'bas', name: 'Bazofil', tip: 'Bazofil (ponowne kliknięcie – model ogólny) – ok. 10–14 µm, grudkowaty od dużych ziarnistości; odcień umowny', geo: bas, mat: cells.wbcMat, zr: 5.9 },
  ];
}
