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
  // UV z rzutu płaskiego z góry (x, z): współrzędne tekstury z obrotu zbiegają się w środku krążka
  // i są nierówne we wgłębieniu, więc relief się tam ściskał; rzut płaski daje równą gęstość wzoru
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (2 * Rr) + .5, pos.getZ(i) / (2 * Rr) + .5);
  uv.needsUpdate = true;
  return g;
}

// LEUKOCYT – kula z setkami drobnych wypustek; kolor wierzchołków przyciemnia zagłębienia
function wbcGeometry(r, nb) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 48));
  const p = g.attributes.position, v = new THREE.Vector3();
  const B = [];
  for (let i = 0; i < nb; i++) B.push([new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(), R(.05, .1), R(.05, .11)]);
  const col = new Float32Array(p.count * 3), lo = new THREE.Color(0x6a5d96), hi = new THREE.Color(0xd8d2f0), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let h = 0;
    for (const [d, w, a] of B) { const dt = v.dot(d); if (dt < .9) continue; const ang = Math.acos(Math.min(1, dt)); h += a * Math.exp(-((ang / w) ** 2)); }
    h = Math.min(h, .16);
    h += .012 * Math.sin(v.x * 41 + v.y * 13) * Math.sin(v.y * 37 - v.z * 19) * Math.sin(v.z * 29 + v.x * 7);
    const k = Math.min(1, h / .13);
    c.copy(lo).lerp(hi, .35 + .65 * k); col.set([c.r, c.g, c.b], i * 3);
    v.multiplyScalar(r * (1 + h)); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  g.userData.closed = true; // bryła zamknięta (dla doktora modeli)
  return g;
}

// TROMBOCYT – spłaszczona płytka z kilkunastoma wypustkami
function pltGeometry() {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 6));
  const p = g.attributes.position, v = new THREE.Vector3();
  const B = [], n = Math.floor(R(9, 15));
  for (let i = 0; i < n; i++) B.push([new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(), R(.13, .22), R(.9, 1.8)]);
  const col = new Float32Array(p.count * 3), lo = new THREE.Color(0x6a2a9a), hi = new THREE.Color(0xe0a8ff), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let h = 0;
    for (const [d, w, a] of B) { const ang = Math.acos(Math.min(1, v.dot(d))); h += a * Math.exp(-((ang / w) ** 2)); }
    c.copy(lo).lerp(hi, Math.min(1, h / 1.2)); col.set([c.r, c.g, c.b], i * 3);
    v.multiplyScalar(1 + h); v.y *= .7; p.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  g.userData.closed = true; // bryła zamknięta (dla doktora modeli)
  return g;
}

export function createCells() {
  const rbcBump = noiseTex(512, 2600, 14); rbcBump.repeat.set(1.8, 1.8);
  const rbcGeo = rbcGeometry();
  const rbcMat = new THREE.MeshPhysicalMaterial({ color: 0x9c0a12, roughness: .4, metalness: 0, clearcoat: .5, clearcoatRoughness: .35, sheen: .7, sheenColor: new THREE.Color(0xff3020), sheenRoughness: .5, emissive: 0x1a0002, bumpMap: rbcBump, bumpScale: 1.6 });
  const wbcMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, clearcoat: .3, clearcoatRoughness: .6, sheen: 1, sheenColor: new THREE.Color(0x9a88e0), sheenRoughness: .5, emissive: 0x0c0a18 });
  const wbcG = [wbcGeometry(5.2, 650), wbcGeometry(5.2, 750)];
  const pltMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .6, sheen: 1, sheenColor: new THREE.Color(0xd090ff), emissive: 0x4a1470, emissiveIntensity: .9 });
  const pltG = pltGeometry();
  return { rbcGeo, rbcMat, wbcG, wbcMat, pltG, pltMat };
}
