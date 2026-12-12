// Białka osocza płynące w tle, zbudowane z kulek: albumina, globuliny (immunoglobulina – kształt „Y”) i fibrynogen.
// Skala mocno powiększona: w rzeczywistości białka mają kilka–kilkadziesiąt nm, a erytrocyt ok. 7 800 nm.
// Liczebność w przybliżeniu jak udział w białkach osocza: albumina najliczniejsza, fibrynogen najrzadszy.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BG, HI, albuminGeo, globulinGeo, fibrinogenGeo, mat } from './protein-shapes.js';
import { R } from './random.js';
import { BOX } from './flow.js';
import { geoRadius } from './cull.js';
import { ribbonGeometry } from './ribbons.js';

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
