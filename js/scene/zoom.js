// Kliknięcie jednej z trzech opisanych komórek (erytrocyt, leukocyt, trombocyt): kamera płynnie podjeżdża do niej,
// ostrość (DOF) przechodzi na nią. Komórki w tle nie reagują i nie blokują kliknięcia.
// Powrót: przycisk „Wróć” lub Esc. Po przybliżeniu kliknięcia w scenę są zablokowane.
import * as THREE from 'three';

export const DEFAULT_FOCUS = 31; // ostrość (odległość) bez przybliżenia

export function createZoom({ canvas, camera, featured, onChange = () => {} }) {
  let zoom = null, last = null, t = 0;
  const ray = new THREE.Raycaster(), pn = new THREE.Vector2();
  const zd = new THREE.Vector3(), zc = new THREE.Vector3();
  const targets = featured.slice(0, 3); // opisane komórki z siatką (osocze nie)
  const pick = targets.map((o) => o.mesh);
  const RADIUS = { c1: 4.2, c2: 5.6, c3: 2.6 }; // do wyliczenia odległości kamery

  // z: opisana komórka { pos, id } albo null
  function set(z) {
    zoom = z;
    if (z) last = z;
    onChange(!!z);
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
    const o = h && targets.find((f) => f.mesh === h.object);
    if (o) set(o);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) set(null); }); // Esc w oknie zamyka okno

  // Modyfikuje bazową pozycję kamery (pos) i punkt patrzenia (look); zwraca ostrość DOF.
  function apply(dt, pos, look) {
    t = Math.min(1, Math.max(0, t + (zoom ? 1 : -1) * dt * .8));
    if (!zoom && t === 0) last = null;
    if (!last) return DEFAULT_FOCUS;
    const e = t * t * (3 - 2 * t), tp = last.pos, d = RADIUS[last.id] * 3.2;
    zd.subVectors(tp, pos).normalize();
    zc.copy(tp).addScaledVector(zd, -d);
    pos.lerp(zc, e); look.lerp(tp, e);
    return DEFAULT_FOCUS + (d - DEFAULT_FOCUS) * e;
  }

  // Przybliżenie z podpisu komórki (klik lub klawiatura); te same blokady co przy kliknięciu w scenę
  function zoomTo(id) {
    if (zoom || t > 0) return;
    const o = targets.find((f) => f.id === id);
    if (o) set(o);
  }

  return { apply, reset: () => set(null), zoomTo };
}
