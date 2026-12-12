// Krzepnięcie przy przybliżonym trombocycie (ok. 8 s, czas sceny – zatrzymuje się w pauzie):
// 1) płytka w spoczynku (gładki krążek) aktywuje się i wypuszcza wypustki,
// 2) z fibrynogenu powstają nici fibryny, które oplatają okolicę płytki,
// 3) w sieć wpadają erytrocyty – powstaje skrzep. Skala jak w scenie (1 jednostka = 1 µm).
import * as THREE from 'three';
import { R } from './random.js';

const T_REST = 1, T_ACT = 2.8, T_END = 8;
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

export function createClot(scene, cells, plt) {
  let built = null, t = -1;

  function build() {
    // Płytka: kształt spoczynkowy jako cel morfingu (te same wierzchołki, bez wypustek – spłaszczony krążek)
    const g = cells.pltG.clone(), p = g.attributes.position, rest = new Float32Array(p.count * 3), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.set(p.getX(i), p.getY(i) / .7, p.getZ(i)).normalize().multiplyScalar(1.25);
      rest.set([v.x, v.y * .45, v.z], i * 3);
    }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rest, 3)); rg.setIndex(g.index); rg.computeVertexNormals();
    g.morphAttributes.position = [rg.attributes.position]; g.morphAttributes.normal = [rg.attributes.normal];

    const group = new THREE.Group(); group.visible = false; scene.add(group);
    // Nici fibryny – krzywe przez losowe punkty wokół płytki, rosnące od środka
    // Matowe, cienkie nici (bez poświaty) – gęsta, nieregularna sieć
    const fibMat = new THREE.MeshStandardMaterial({ color: 0xc9b48a, roughness: .8 });
    const strands = Array.from({ length: 34 }, (_, k) => {
      const a = new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize().multiplyScalar(R(.5, 2.5));
      const pts = [a];
      for (let j = 0; j < 3; j++) pts.push(pts[j].clone().add(new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize().multiplyScalar(R(2, 3.8))).clampLength(0, 8.5));
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, R(.025, .045), 5);
      const m = new THREE.Mesh(geo, fibMat); group.add(m);
      return { m, n: geo.index.count, t0: 2 + k * .09 + R(0, .3) };
    });
    // Erytrocyty wpadające w sieć
    const rbcs = Array.from({ length: 4 }, (_, k) => {
      const dir = new THREE.Vector3(Math.cos(k * 1.7 + .4), Math.sin(k * 2.3) * .5, Math.sin(k * 1.7 + .4)).normalize();
      const m = new THREE.Mesh(cells.rbcGeo, cells.rbcMat); m.visible = false; group.add(m);
      return { m, end: dir.clone().multiplyScalar(R(6, 7.5)), start: dir.clone().multiplyScalar(26).add(new THREE.Vector3(-14, 0, 0)), rot: new THREE.Euler(R(0, 3), R(0, 3), R(0, 3)), t0: 3 + k * .55 };
    });
    built = { g, base: plt.mesh.geometry, group, strands, rbcs };
  }

  function start() {
    if (!built) build();
    plt.mesh.geometry = built.g; plt.mesh.updateMorphTargets(); built.group.visible = true; t = 0;
    plt.zr = 7.5; plt.rad = 14; // kamera dalej (widać skrzep), tło omija większy obszar
  }
  function stop() {
    if (t < 0) return;
    t = -1; plt.mesh.geometry = built.base; plt.mesh.updateMorphTargets(); built.group.visible = false;
    plt.zr = undefined; plt.rad = plt.rad0;
  }
  // Zwraca true, dopóki animacja trwa
  function update(dt) {
    if (t < 0) return false;
    t += dt;
    const b = built;
    // spoczynek → aktywacja
    plt.mesh.morphTargetInfluences[0] = t < T_REST ? ease(t / T_REST) : 1 - ease((t - T_REST) / (T_ACT - T_REST));
    b.group.position.copy(plt.pos);
    for (const s of b.strands) s.m.geometry.setDrawRange(0, Math.floor(s.n * ease((t - s.t0) / 2.6) / 3) * 3);
    for (const r of b.rbcs) {
      const k = ease((t - r.t0) / 2.6);
      r.m.visible = t > r.t0;
      r.m.position.lerpVectors(r.start, r.end, k);
      r.m.rotation.set(r.rot.x + (1 - k) * t * .6, r.rot.y + (1 - k) * t * .4, r.rot.z);
    }
    return t < T_END;
  }
  return { start, stop, update, running: () => t >= 0 && t < T_END, active: () => t >= 0 };
}
