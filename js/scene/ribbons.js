// Modele wstążkowe („naukowe”) białek z eksperymentalnych struktur RCSB PDB (js/data/struktury.js):
// gładka krzywa przez atomy Cα każdego łańcucha; helisy jako szerokie, płaskie wstęgi (zwijają się w spirale),
// kartki β jako płaskie strzałki (grot na końcu kartki), pozostałe odcinki jako cienka rurka.
import * as THREE from 'three';
import { STRUKTURY } from '../data/struktury.js';

const PER = 6, RING = 10; // próbki krzywej na resztę, wierzchołki przekroju
// Przekrój [szerokość, grubość] połówkowo, w Å
const SHAPE = { H: [1.5, .32], E: [1.15, .3], C: [.32, .32] };

// Kolory: albumina wg domen I–III (reszty 1–195, 196–383, 384–585), IgG – łańcuchy ciężkie i lekkie, fibrynogen – α, β, γ
const COLORS = {
  albumin: (ch, i) => [0xf2cf73, 0xe3a94e, 0xf6dc9a][i < 195 ? 0 : i < 383 ? 1 : 2],
  igg: (ch) => ({ H: 0x5ec2d4, K: 0x3f9fb8, L: 0xa9e2ef, M: 0xe2a0b8 })[ch.id],
  fib: (ch) => ({ alfa: 0xe9b6c9, beta: 0xdcbc86, gamma: 0xc6b0e2 })[ch.type],
};

function segmentGeometry(pts, ss, color, out) {
  const n = pts.length;
  // Kartki β: wygładzenie zygzaka Cα, żeby strzałka była płaska
  const P = pts.map((p, i) => ss[i] !== 'E' || i === 0 || i === n - 1 ? p.clone()
    : pts[i - 1].clone().multiplyScalar(.25).addScaledVector(p, .5).addScaledVector(pts[i + 1], .25));
  // Kierunek „do środka” zgięcia w każdej reszcie (dla helisy – ku osi, dla kartki – prostopadle do jej płaszczyzny)
  const G = P.map((p, i) => {
    if (i === 0 || i === n - 1) return null;
    return new THREE.Vector3().subVectors(P[i - 1], p).add(new THREE.Vector3().subVectors(P[i + 1], p)).normalize();
  });
  G[0] = G[1] || new THREE.Vector3(0, 1, 0); G[n - 1] = G[n - 2] || G[0];
  for (let i = 1; i < n; i++) if (G[i].dot(G[i - 1]) < 0) G[i].negate(); // bez przeskoków o 180°
  const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal');
  const m = (n - 1) * PER + 1, pos = [], nor = [], col = [], idx = [];
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), c = new THREE.Color();
  // Koniec kartki: grot – szerzej na początku ostatniej reszty, zwężenie do zera
  const lastE = (i) => ss[i] === 'E' && ss[i + 1] !== 'E';
  for (let k = 0; k < m; k++) {
    const u = k / (m - 1), f = k / PER, i = Math.min(n - 1, Math.floor(f)), t = f - i;
    const p = curve.getPoint(u); // parametr wg numeru reszty (zgodny z i, t)
    curve.getTangent(u, T);
    N.copy(G[i]).lerp(G[Math.min(n - 1, i + 1)], t);
    N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N).normalize();
    // Szerokość i grubość: płynne przejścia między rodzajami odcinków
    const a = SHAPE[ss[i]], b = SHAPE[ss[Math.min(n - 1, i + 1)]];
    let w = a[0] + (b[0] - a[0]) * t, h = a[1] + (b[1] - a[1]) * t;
    if (lastE(i)) { w = SHAPE.E[0] * 1.7 * (1 - t) + SHAPE.C[0] * t; h = SHAPE.E[1]; }
    c.setHex(color(i));
    for (let r = 0; r < RING; r++) {
      const th = r / RING * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th);
      pos.push(p.x + B.x * w * cs + N.x * h * sn, p.y + B.y * w * cs + N.y * h * sn, p.z + B.z * w * cs + N.z * h * sn);
      const nx = B.x * h * cs + N.x * w * sn, ny = B.y * h * cs + N.y * w * sn, nz = B.z * h * cs + N.z * w * sn, l = Math.hypot(nx, ny, nz) || 1;
      nor.push(nx / l, ny / l, nz / l); col.push(c.r, c.g, c.b);
    }
    if (k > 0) for (let r = 0; r < RING; r++) {
      const a0 = (k - 1) * RING + r, a1 = (k - 1) * RING + (r + 1) % RING, b0 = a0 + RING, b1 = a1 + RING;
      idx.push(a0, b0, a1, a1, b0, b1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  out.push(g);
}

// Geometria wstążkowa jednego białka ('albumin' | 'igg' | 'fib'), wyśrodkowana i przeskalowana do promienia radius
export function ribbonGeometry(key, radius, merge) {
  const s = STRUKTURY[key], parts = [];
  for (const ch of s.chains) {
    let base = 0;
    for (const seg of ch.segs) {
      const pts = []; for (let i = 0; i < seg.ca.length; i += 3) pts.push(new THREE.Vector3(seg.ca[i] / 10, seg.ca[i + 1] / 10, seg.ca[i + 2] / 10));
      const off = base; segmentGeometry(pts, seg.ss, (i) => COLORS[key](ch, off + i), parts); base += pts.length;
    }
  }
  const g = merge(parts);
  g.computeBoundingSphere();
  const k = radius / g.boundingSphere.radius, c = g.boundingSphere.center;
  g.translate(-c.x, -c.y, -c.z).scale(k, k, k);
  g.userData.source = s.source; g.userData.pdb = s.pdb;
  return g;
}
