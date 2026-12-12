// Białka osocza płynące w tle, zbudowane z kulek: albumina, globuliny (immunoglobulina – kształt „Y”) i fibrynogen.
// Skala mocno powiększona: w rzeczywistości białka mają kilka–kilkadziesiąt nm, a erytrocyt ok. 7 800 nm.
// Liczebność w przybliżeniu jak udział w białkach osocza: albumina najliczniejsza, fibrynogen najrzadszy.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { R } from './random.js';
import { BOX } from './flow.js';
import { geoRadius } from './cull.js';
import { ribbonGeometry } from './ribbons.js';

// Cząsteczki zbudowane z kulek (jak modele atomowe): każda kulka ma własny odcień (kolory wierzchołków).
// q = { d: szczegółowość kulki, k: mnożnik liczby kulek } – tło: mniej i prostsze kulki, modele w osoczu: więcej i gładsze.
const BG = { d: 1, k: .45 }, HI = { d: 2, k: 1 };
const C = (h) => new THREE.Color(h);

// Jedna kulka z kolorem; occ – bryła zasłaniająca (środek, promień) do usuwania niewidocznych trójkątów
function ball(r, p, col, d) {
  const g = new THREE.IcosahedronGeometry(r, d); g.deleteAttribute('uv'); g.translate(p.x, p.y, p.z);
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.userData.occ = { a: p.clone(), b: p.clone(), r: r * inr(d) };
  return g;
}
// Ściany wielościanu leżą wewnątrz kuli – zasłaniać może tylko to, co jest pod ścianami (promień wpisany)
const INR = {};
function inr(d) {
  if (INR[d]) return INR[d];
  const p = new THREE.IcosahedronGeometry(1, d).attributes.position, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3();
  let m = 1;
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2);
    n.subVectors(C, B).cross(B.clone().sub(A)).normalize(); m = Math.min(m, Math.abs(n.dot(A)));
  }
  return (INR[d] = m * .995);
}
// Scalanie bez trójkątów schowanych w całości w innej kulce lub trzonie (bryły wypukłe – obraz bez zmian)
const segDist = (v, a, b, t = new THREE.Vector3(), u = new THREE.Vector3()) => {
  t.subVectors(b, a); const l = t.lengthSq(); u.subVectors(v, a);
  const k = l ? Math.max(0, Math.min(1, u.dot(t) / l)) : 0;
  return u.addScaledVector(t, -k).length();
};
function mergeVisible(parts) {
  const occ = parts.map((g) => g.userData.occ);
  const mid = occ.map((o) => o.a.clone().add(o.b).multiplyScalar(.5)), ext = occ.map((o, i) => o.a.distanceTo(mid[i]) + o.r / .9);
  const v = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3();
  const out = parts.map((g, gi) => {
    const near = occ.map((o, j) => j !== gi && mid[j].distanceTo(mid[gi]) < ext[j] + ext[gi] ? j : -1).filter((j) => j >= 0);
    if (!near.length) return g;
    const P = g.attributes.position, keep = [];
    const inside = (i, o) => segDist(v.fromBufferAttribute(P, i), o.a, o.b, t, u) < o.r;
    for (let i = 0; i < P.count; i += 3) {
      if (!near.some((j) => inside(i, occ[j]) && inside(i + 1, occ[j]) && inside(i + 2, occ[j]))) keep.push(i, i + 1, i + 2);
    }
    if (keep.length === P.count) return g;
    const r = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) {
      const src = g.attributes[k].array, a = new Float32Array(keep.length * 3);
      keep.forEach((i, n) => { a[n * 3] = src[i * 3]; a[n * 3 + 1] = src[i * 3 + 1]; a[n * 3 + 2] = src[i * 3 + 2]; });
      r.setAttribute(k, new THREE.BufferAttribute(a, 3));
    }
    return r;
  });
  return mergeGeometries(out);
}
function colorAttr(g, col) {
  g = g.toNonIndexed(); g.deleteAttribute('uv');
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
// Odcień z palety: losowe przejście między kolorami bazowymi, rzadko kolor akcentu
function shade(pal, accent, pa = .05) {
  if (accent && R(0, 1) < pa) return C(accent);
  const c = C(pal[0]).lerp(C(pal[1 + Math.floor(R(0, pal.length - 1))]), R(0, 1));
  return c.multiplyScalar(R(.88, 1.06));
}
// Kulki na powierzchni bryły: losowe punkty wewnątrz (inside), tylko przy brzegu, w nierównych odstępach i z różnym zachodzeniem
function shell(inside, box, n, r, mk) {
  const pts = [], v = new THREE.Vector3(), dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  for (let t = 0; t < n * 400 && pts.length < n; t++) {
    v.set(R(box[0], box[1]), R(box[2], box[3]), R(box[4], box[5]));
    if (!inside(v)) continue;
    const st = r * 1.4;
    if (dirs.every(([x, y, z]) => inside(new THREE.Vector3(v.x + x * st, v.y + y * st, v.z + z * st)))) continue; // wnętrze – niewidoczne
    const ri = r * R(.75, 1.25), ov = R(.55, 1.05); // wielkość i zachodzenie na siebie
    if (pts.some((q) => q.p.distanceTo(v) < (q.r + ri) * ov)) continue;
    pts.push({ p: v.clone(), r: ri });
  }
  return pts.map((q) => mk(q.p, q.r));
}

// ALBUMINA – nieregularne „serce” z wielu kulek
function albuminGeo(q) {
  const ph = [R(0, 6), R(0, 6), R(0, 6)];
  const inside = (p) => {
    const x = p.x + .13 * Math.sin(2.1 * p.y + ph[0]), y = p.y + .12 * Math.sin(2.4 * p.x + ph[1]); // zniekształcenie zarysu
    const h = (x * x + y * y - 1) ** 3 - x * x * y ** 3;
    return h <= 0 && Math.abs(p.z + .08 * Math.sin(3 * p.x + ph[2])) < .42 * (1 - .25 * Math.abs(y));
  };
  const n = Math.round(150 * q.k), r = .2 / Math.sqrt(q.k);
  const pal = [0xf2cf73, 0xe3a94e, 0xfff0b4], d = q.d;
  const g = mergeVisible(shell(inside, [-1.3, 1.3, -1.1, 1.35, -.5, .5], n, r, (p, ri) => ball(ri, p, shade(pal, 0xe8875a), d)));
  return g.scale(.4, .4, .4); // ok. 0,9 jednostki szerokości
}
// GLOBULINA (immunoglobulina G) – „Y” jak dotąd, pokryty ziarnistą warstwą kulek (bez gładkiej powierzchni)
function globulinGeo(q) {
  const a = .62, d = q.d;
  const segs = [ // [środek x, y, kąt od pionu, długość]
    [0, -.3, 0, .42], [-.24, .2, a, .46], [.24, .2, -a, .46],
  ];
  const core = C(0x4aa7bd), pal = [0x8fd3ea, 0x5ec2d4, 0xb4e6f2];
  const Z = new THREE.Vector3(0, 0, 1);
  const parts = segs.map(([x, y, ang, len]) => {
    const g = colorAttr(new THREE.CapsuleGeometry(.085, len, 4, 10).rotateZ(ang).translate(x, y, 0), core), c = new THREE.Vector3(x, y, 0);
    g.userData.occ = { a: new THREE.Vector3(0, -len / 2, 0).applyAxisAngle(Z, ang).add(c), b: new THREE.Vector3(0, len / 2, 0).applyAxisAngle(Z, ang).add(c), r: .085 * .9 };
    return g;
  });
  const hub = colorAttr(new THREE.SphereGeometry(.12, 12, 8).translate(0, -.06, 0), core);
  hub.userData.occ = { a: new THREE.Vector3(0, -.06, 0), b: new THREE.Vector3(0, -.06, 0), r: .12 * .9 };
  parts.push(hub);
  const n = Math.round(240 * q.k), br = .045 / Math.sqrt(q.k) * .8;
  for (let i = 0; i < n; i++) {
    const [x, y, ang, len] = segs[i % 3];
    const t = R(-.5, .5) * (len + .1), th = R(0, 6.283), rr = .085 + br * R(.1, .6);
    const p = new THREE.Vector3(Math.cos(th) * rr, t, Math.sin(th) * rr).applyAxisAngle(new THREE.Vector3(0, 0, 1), ang).add(new THREE.Vector3(x, y, 0));
    parts.push(ball(br * R(.7, 1.25), p, shade(pal, 0xe2708c, .04), d));
  }
  return mergeVisible(parts);
}
// FIBRYNOGEN – trzy łańcuchy kulek skręcone w spiralę, zgrubienia (środkowe i końcowe) z kulek o nieregularnym kształcie
function fibrinogenGeo(q) {
  const d = q.d, parts = [];
  const strands = [[0xe9b6c9, 0xf3cbd8], [0xdcbc86, 0xecd2a0], [0xc6b0e2, 0xd8c6ee]];
  const step = .055 / Math.sqrt(q.k) * .9, br = step * .75, bend = (x) => .07 * Math.sin(x * 1.8);
  strands.forEach((pal, k) => {
    for (let x = -.78; x <= .78; x += step) {
      const ang = x / .32 * Math.PI + k * 2.094, rr = .055;
      parts.push(ball(br * R(.85, 1.15), new THREE.Vector3(x, bend(x) + Math.cos(ang) * rr, Math.sin(ang) * rr), shade(pal), d));
    }
  });
  const nodule = (cx, R0, pal, n) => {
    const ph = [R(0, 6), R(0, 6), R(0, 6)], c = new THREE.Vector3(cx, bend(cx), 0);
    const inside = (p) => { const v = p.clone().sub(c), l = v.length() || 1e-6; v.divideScalar(l);
      return l < R0 * (1 + .22 * Math.sin(3 * v.x + ph[0]) * Math.sin(2 * v.y + ph[1]) + .15 * Math.sin(4 * v.z + ph[2])); };
    const e = R0 * 1.4;
    parts.push(...shell(inside, [cx - e, cx + e, c.y - e, c.y + e, -e, e], Math.round(n * q.k), R0 * .36 / Math.sqrt(q.k), (p, ri) => ball(ri, p, shade(pal), d)));
  };
  nodule(-.88, .2, [0xf2b9b4, 0xf8d0cc], 46); nodule(.88, .19, [0xf3caa0, 0xf9dcbc], 44); nodule(0, .12, [0xdcbc86, 0xe9b6c9], 22);
  return mergeVisible(parts);
}

const mat = () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .4, clearcoatRoughness: .4, sheen: .4, sheenColor: new THREE.Color(0xffffff), sheenRoughness: .6 });

export function createProteins(scene, counts = { alb: 170, glob: 110, fib: 28 }) {
  const kinds = [
    { geo: albuminGeo(BG), make: albuminGeo, mat: mat(), n: counts.alb, s: [1.6, 2.2] },
    { geo: globulinGeo(BG), make: globulinGeo, mat: mat(), n: counts.glob, s: [1.6, 2.1] },
    { geo: fibrinogenGeo(BG), make: fibrinogenGeo, mat: mat(), n: counts.fib, s: [1.5, 2] },
  ];
  for (const k of kinds) {
    k.mesh = new THREE.InstancedMesh(k.geo, k.mat, k.n); scene.add(k.mesh);
    k.mesh.frustumCulled = false; k.r = geoRadius(k.geo); // rysowane tylko sztuki w kadrze
    k.st = Array.from({ length: k.n }, () => ({
      p: new THREE.Vector3(R(-BOX.x, BOX.x), R(-BOX.y, BOX.y), R(BOX.zFar, BOX.zNear)),
      ax: new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(),
      a: R(0, 6.3), w: R(-.9, .9), v: R(1.4, 3), ph: R(0, 6.3), s: R(k.s[0], k.s[1]),
    }));
  }
  const dmy = new THREE.Object3D(), v3 = new THREE.Vector3();

  function update(dt, T, featured, sees = () => true) {
    for (const k of kinds) {
      let j = 0;
      k.st.forEach((s) => {
        s.p.x += s.v * dt;
        s.p.y += Math.sin(T * .7 + s.ph) * .5 * dt;
        s.p.z += Math.cos(T * .5 + s.ph) * .4 * dt;
        if (s.p.x > BOX.x) { s.p.x = -BOX.x; s.p.y = R(-BOX.y, BOX.y); s.p.z = R(BOX.zFar, BOX.zNear); }
        for (const o of featured) { // nie wchodzą w opisane komórki
          v3.subVectors(s.p, o.pos);
          const d = v3.length(), m = o.rad + 2;
          if (d < m) s.p.addScaledVector(v3.normalize(), m - d);
        }
        s.a += s.w * dt;
        if (!sees(s.p, k.r * s.s)) return;
        dmy.position.copy(s.p); dmy.quaternion.setFromAxisAngle(s.ax, s.a); dmy.scale.setScalar(s.s); dmy.updateMatrix();
        k.mesh.setMatrixAt(j++, dmy.matrix);
      });
      k.mesh.count = j; k.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  update(0, 0, []);
  return { update, kinds };
}

// Trzy powiększone modele (albumina, globulina, fibrynogen) unoszące się w osoczu po jego przybliżeniu.
// Położenie względem środka skupiska osocza; f = 0..1 – stopień pojawienia się (skala).
export function createPlasmaModels(scene, kinds) {
  const spots = [
    { off: [-.75, .35, 0], s: .72, ax: [.3, 1, .2], w: .5 },
    { off: [.8, .3, 0], s: .8, ax: [-.4, .8, .5], w: -.42 },
    { off: [0, -.6, 0], s: .5, ax: [.2, .4, 1], w: .3 },
  ];
  const ms = kinds.map((k, i) => { // Ciemniejszy materiał: w przybliżonym osoczu złote światło i poświata rozjaśniałyby kolory do bieli
    const zm = k.mat.clone(); zm.color.set(0xa4a4a4); zm.sheen = 0; zm.clearcoat = .25;
    const m = new THREE.Mesh(k.make(HI), zm); m.visible = false; scene.add(m); return { m, ...spots[i], ax: new THREE.Vector3(...spots[i].ax).normalize(), ph: i * 2.1 }; });
  const items = ms.map((o, i) => ({ id: ['c5', 'c6', 'c7'][i], pos: o.m.position, mesh: o.m }));
  // Styl modeli: 'kulki' (poglądowy) albo 'wstazki' (z eksperymentalnej struktury PDB, liczony przy pierwszym wyborze)
  const KEYS = ['albumin', 'igg', 'fib'];
  ms.forEach((o) => { o.balls = o.m.geometry; });
  // Geometria wstążkowa i-tego białka, liczona raz (wspólna dla osocza i słowniczka)
  function ribbon(i) {
    const o = ms[i];
    if (!o.ribbon) o.ribbon = ribbonGeometry(KEYS[i], (o.balls.computeBoundingSphere(), o.balls.boundingSphere.radius), mergeGeometries);
    return o.ribbon;
  }
  function setStyle(style) { ms.forEach((o, i) => { o.m.geometry = style === 'wstazki' ? ribbon(i) : o.balls; }); }
  function update(T, center, f) {
    for (const o of ms) {
      o.m.visible = f > .01;
      if (!o.m.visible) continue;
      o.m.position.set(center.x + o.off[0] + Math.sin(T * .6 + o.ph) * .12, center.y + o.off[1] + Math.sin(T * .45 + o.ph * 2) * .1, center.z + o.off[2] + Math.cos(T * .4 + o.ph) * .1);
      o.m.quaternion.setFromAxisAngle(o.ax, T * o.w + o.ph);
      o.m.scale.setScalar(o.s * f);
    }
  }
  return { update, items, setStyle, ribbon };
}
