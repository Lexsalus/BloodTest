// Przybliżanie opisanych elementów: erytrocyt, leukocyt, trombocyt i osocze (świecące skupisko).
// - kliknięcie elementu w scenie albo jego podpisu: kamera płynnie podjeżdża, ostrość (DOF) przechodzi na niego;
// - w trakcie przybliżenia kliknięcie innego elementu (lub jego podpisu) płynnie przenosi kamerę na niego,
//   a kliknięcie w scenę obok – cofa do widoku ogólnego (tak jak przycisk „Wróć” i Esc; przy osoczu – każde kliknięcie);
// - w przybliżonym osoczu kliknięcie białka (lub jego podpisu) przybliża je; „Wróć”, Esc i kliknięcie obok wracają do osocza;
// - komórki tła nie reagują i nie blokują kliknięcia; w trakcie powrotu kliknięcia w scenę są ignorowane.
import * as THREE from 'three';

export const DEFAULT_FOCUS = 31; // ostrość (odległość) bez przybliżenia
const RADIUS = { c1: 4.2, c2: 5.6, c3: 2.6, c4: 3, c5: .62, c6: .62, c7: .8 }; // c5–c7: białka w przybliżonym osoczu // rozmiar celu – kamera staje w odległości 3,2 × promień

export function createZoom({ canvas, camera, featured, extra = [], warp = (x, y) => [x, y], onChange = () => {} }) {
  let zoom = null, last = null, t = 0;
  const ray = new THREE.Raycaster(), pn = new THREE.Vector2();
  ray.params.Points.threshold = 1.2; // skupisko osocza to chmura punktów
  const zd = new THREE.Vector3(), zc = new THREE.Vector3();
  const targets = [...featured, ...extra].filter((o) => RADIUS[o.id] && o.mesh); // extra: białka (o.parent – osocze)
  // Wygładzony cel kamery – przejście między elementami bez powrotu do widoku ogólnego
  const sm = { pos: new THREE.Vector3(), d: 0, r: 0, ready: false };

  function set(z) {
    zoom = z;
    if (z) last = z;
    onChange(z);
  }
  function pickAt(e) {
    const r = canvas.getBoundingClientRect();
    // warp: punkt ekranu → punkt obrazu sceny (przy „rybim oku” obraz jest przesunięty względem ekranu)
    pn.set(...warp((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1));
    ray.setFromCamera(pn, camera);
    const live = targets.filter((o) => !o.hide && o.mesh.visible);
    const hits = ray.intersectObjects(live.map((o) => o.mesh), false).map((h) => live.find((o) => o.mesh === h.object));
    return hits.find((o) => o.parent) || hits[0] || null; // białko ma pierwszeństwo przed chmurą osocza wokół niego
  }
  // Wybór elementu: przybliż, przenieś kamerę na inny albo (gdy null w trakcie przybliżenia) cofnij
  function choose(o) {
    if (!zoom && t > 0) return;          // trwa powrót do widoku ogólnego
    if (!o) { if (zoom) set(zoom.parent || null); return; } // z białka – z powrotem do osocza
    if (o !== zoom) set(o);
  }

  let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; // to było przeciągnięcie
    down = null;
    const o = pickAt(e);
    // osocze nie ma wyraźnej granicy – po przybliżeniu wypełnia widok, więc każde kliknięcie w scenę cofa
    choose(o === zoom && o && o.id === 'c4' ? null : o);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) back(); }); // Esc w oknie zamyka okno

  // Modyfikuje bazową pozycję kamery (pos) i punkt patrzenia (look); zwraca ostrość DOF.
  function apply(dt, pos, look) {
    t = Math.min(1, Math.max(0, t + (zoom ? 1 : -1) * dt * .8));
    if (!zoom && t === 0) { last = null; sm.ready = false; }
    if (!last) return DEFAULT_FOCUS;
    const r = last.zr || RADIUS[last.id], d = r * 3.2; // zr – rozmiar bieżącego wariantu wyglądu
    if (!sm.ready) { sm.pos.copy(last.pos); sm.d = d; sm.r = r; sm.ready = true; }
    const k = 1 - Math.exp(-dt * 2.5);   // przejście do innego elementu ≈ 1 s
    sm.pos.lerp(last.pos, k); sm.d += (d - sm.d) * k; sm.r += (r - sm.r) * k;
    const e = t * t * (3 - 2 * t);
    zd.subVectors(sm.pos, pos).normalize();
    zc.copy(sm.pos).addScaledVector(zd, -sm.d);
    pos.lerp(zc, e); look.lerp(sm.pos, e);
    // ostrość na przedniej powierzchni elementu (widocznej), nie na jego środku
    return DEFAULT_FOCUS + (sm.d - sm.r * .85 - DEFAULT_FOCUS) * e;
  }

  // Z podpisu elementu (klik lub klawiatura)
  const zoomTo = (id) => choose(targets.find((o) => o.id === id) || null);

  function back() { if (zoom) set(zoom.parent || null); }
  // Bieżący (lub wygasający) cel i stopień przybliżenia 0..1 – dla efektów zależnych od celu
  const info = () => ({ id: last ? last.id : null, e: t * t * (3 - 2 * t) });

  return { apply, reset: back, zoomTo, info };
}
