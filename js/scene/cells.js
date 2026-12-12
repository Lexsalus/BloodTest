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
// Kolory wierzchołków, normalne, znacznik bryły zamkniętej (dla doktora modeli)
function finishBlobby(g, col) {
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  g.userData.closed = true;
  return g;
}

// LEUKOCYT – kula z setkami drobnych wypustek; kolor wierzchołków przyciemnia zagłębienia
function wbcGeometry(r, nb) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 48));
  const p = g.attributes.position, v = new THREE.Vector3();
  const B = randomBlobs(nb, .05, .1, .05, .11);
  const col = new Float32Array(p.count * 3), lo = new THREE.Color(0x6a5d96), hi = new THREE.Color(0xd8d2f0), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let h = Math.min(blobHeight(v, B, .9), .16);
    h += .012 * Math.sin(v.x * 41 + v.y * 13) * Math.sin(v.y * 37 - v.z * 19) * Math.sin(v.z * 29 + v.x * 7);
    c.copy(lo).lerp(hi, .35 + .65 * Math.min(1, h / .13)); col.set([c.r, c.g, c.b], i * 3);
    v.multiplyScalar(r * (1 + h)); p.setXYZ(i, v.x, v.y, v.z);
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

export function createCells() {
  const rbcBump = noiseTex(512, 2600, 14);
  const rbcGeo = rbcGeometry();
  const rbcMat = triplanarBump(new THREE.MeshPhysicalMaterial({ color: 0x9c0a12, roughness: .4, metalness: 0, clearcoat: .5, clearcoatRoughness: .35, sheen: .7, sheenColor: new THREE.Color(0xff3020), sheenRoughness: .5, emissive: 0x1a0002, bumpMap: rbcBump, bumpScale: 1.6 }));
  const wbcMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, clearcoat: .3, clearcoatRoughness: .6, sheen: 1, sheenColor: new THREE.Color(0x9a88e0), sheenRoughness: .5, emissive: 0x0c0a18 });
  const wbcG = [wbcGeometry(5.2, 650), wbcGeometry(5.2, 750)];
  const pltMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .6, sheen: 1, sheenColor: new THREE.Color(0xd090ff), emissive: 0x4a1470, emissiveIntensity: .9 });
  const pltG = pltGeometry();
  return { rbcGeo, rbcMat, wbcG, wbcMat, pltG, pltMat };
}
