// Kliknięcie komórki: kamera płynnie podjeżdża do niej, ostrość (DOF) przechodzi na nią.
// Powrót: przycisk „Wróć” lub Esc. Po przybliżeniu inne komórki nie reagują na kliknięcia.
import * as THREE from 'three';

export const DEFAULT_FOCUS = 31; // ostrość (odległość) bez przybliżenia

export function createZoom({ canvas, camera, featured, flow, onChange = () => {} }) {
  let zoom = null, last = null, t = 0;
  const ray = new THREE.Raycaster(), pn = new THREE.Vector2();
  const zd = new THREE.Vector3(), zc = new THREE.Vector3();
  const pick = [featured[0].mesh, featured[1].mesh, featured[2].mesh, flow.rbcI, flow.pltI, ...flow.wbcS.map((s) => s.m)];

  function set(z) {
    if (zoom && zoom.s) zoom.s.hold = false;
    zoom = z;
    if (z) { if (z.s) z.s.hold = true; last = z; }
    onChange(!!z);
  }

  // z: { s?: stan komórki tła, p(): pozycja, r: promień do wyliczenia odległości kamery }
  function targetFromHit(h) {
    const o = featured.find((f) => f.mesh === h.object);
    if (o) return { p: () => o.pos, r: o.id === 'c2' ? 5.6 : o.id === 'c3' ? 2.6 : 4.2 };
    if (h.object === flow.rbcI) { const s = flow.rbcS[h.instanceId]; return { s, p: () => s.p, r: 4.2 * s.s }; }
    if (h.object === flow.pltI) { const s = flow.pltS[h.instanceId]; return { s, p: () => s.p, r: 2.4 * s.s }; }
    const s = flow.wbcS.find((w) => w.m === h.object); return { s, p: () => s.p, r: 5.6 * s.s };
  }

  let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; // to było przeciągnięcie
    down = null;
    if (zoom || t > 0) return; // w trakcie przybliżenia (i powrotu) kliknięcia w scenę są zablokowane
    const r = canvas.getBoundingClientRect();
    pn.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(pn, camera);
    const h = ray.intersectObjects(pick, false)[0];
    if (h) set(targetFromHit(h));
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') set(null); });

  // Modyfikuje bazową pozycję kamery (pos) i punkt patrzenia (look); zwraca ostrość DOF.
  function apply(dt, pos, look) {
    t = Math.min(1, Math.max(0, t + (zoom ? 1 : -1) * dt * .8));
    if (!zoom && t === 0) last = null;
    if (!last) return DEFAULT_FOCUS;
    const e = t * t * (3 - 2 * t), tp = last.p(), d = last.r * 3.2;
    zd.subVectors(tp, pos).normalize();
    zc.copy(tp).addScaledVector(zd, -d);
    pos.lerp(zc, e); look.lerp(tp, e);
    return DEFAULT_FOCUS + (d - DEFAULT_FOCUS) * e;
  }

  return { apply, reset: () => set(null) };
}
