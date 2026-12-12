// Tło: setki płynących komórek (InstancedMesh) i ich ruch z omijaniem opisanych komórek.
import * as THREE from 'three';
import { R } from './random.js';
import { geoRadius } from './cull.js';

export const BOX = { x: 95, y: 48, zNear: -18, zFar: -170 };

const makeStates = (n) => Array.from({ length: n }, () => ({
  p: new THREE.Vector3(R(-BOX.x, BOX.x), R(-BOX.y, BOX.y), R(BOX.zFar, BOX.zNear)),
  ax: new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(),
  a: R(0, 6.3), w: R(-.35, .35), v: R(1.2, 2.6), ph: R(0, 6.3), s: R(.88, 1.08),
  q: new THREE.Quaternion().setFromEuler(new THREE.Euler(R(0, 6.3), R(0, 6.3), R(0, 6.3))),
}));

export function createFlow(scene, cells, counts = { rbc: 300, plt: 110, wbc: 6 }) {
  const rbcI = new THREE.InstancedMesh(cells.rbcGeo, cells.rbcMat, counts.rbc); scene.add(rbcI);
  const rbcS = makeStates(counts.rbc), c0 = new THREE.Color();
  rbcS.forEach((s, i) => { s.col = c0.setHSL(R(.985, 1.01) % 1, R(.8, .95), R(.38, .5)).clone(); rbcI.setColorAt(i, s.col); });

  const pltI = new THREE.InstancedMesh(cells.pltG, cells.pltMat, counts.plt); scene.add(pltI);
  const pltS = makeStates(counts.plt); pltS.forEach((s) => s.s = R(.45, .8));

  const wbcS = makeStates(counts.wbc).map((s, i) => {
    const m = new THREE.Mesh(cells.wbcG[i % 2], cells.wbcMat);
    s.s = R(.75, 1); m.scale.setScalar(s.s); scene.add(m); s.m = m; s.p.z = R(-60, BOX.zFar);
    return s;
  });

  const dmy = new THREE.Object3D(), q = new THREE.Quaternion(), v3 = new THREE.Vector3();
  // Rysowane są tylko sztuki w kadrze (zbite na początek bufora, count = liczba widocznych); ruch liczony dla wszystkich
  rbcI.frustumCulled = pltI.frustumCulled = false;
  const rbcR = geoRadius(cells.rbcGeo), pltR = geoRadius(cells.pltG);

  // Przesuwa komórkę z prądem, zawija na krawędzi pudła, odpycha od opisanych komórek.
  function step(s, dt, T, featured) {
    s.p.x += s.v * dt;
    s.p.y += Math.sin(T * .4 + s.ph) * .35 * dt;
    s.p.z += Math.cos(T * .3 + s.ph) * .3 * dt;
    if (s.p.x > BOX.x) { s.p.x = -BOX.x; s.p.y = R(-BOX.y, BOX.y); s.p.z = R(BOX.zFar, BOX.zNear); }
    for (const o of featured) {
      v3.subVectors(s.p, o.pos);
      const d = v3.length(), m = o.rad + 6 * s.s;
      if (d < m) s.p.addScaledVector(v3.normalize(), m - d);
    }
    s.a += s.w * dt;
    q.setFromAxisAngle(s.ax, s.a);
    dmy.quaternion.copy(s.q).premultiply(q);
    dmy.position.copy(s.p); dmy.scale.setScalar(s.s); dmy.updateMatrix();
  }

  function update(dt, T, featured, sees = () => true) {
    let j = 0;
    rbcS.forEach((s) => {
      step(s, dt, T, featured);
      if (sees(s.p, rbcR * s.s)) { rbcI.setMatrixAt(j, dmy.matrix); rbcI.setColorAt(j, s.col); j++; }
    });
    rbcI.count = j; rbcI.instanceMatrix.needsUpdate = true; rbcI.instanceColor.needsUpdate = true;
    j = 0;
    pltS.forEach((s) => { step(s, dt * 1.2, T, featured); if (sees(s.p, pltR * s.s)) pltI.setMatrixAt(j++, dmy.matrix); });
    pltI.count = j; pltI.instanceMatrix.needsUpdate = true;
    wbcS.forEach((s) => { step(s, dt * .6, T, featured); s.m.position.copy(s.p); s.m.quaternion.copy(dmy.quaternion); });
  }

  return { rbcI, rbcS, pltI, pltS, wbcS, update };
}
