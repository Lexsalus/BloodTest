// Linie odnośników: od ramki opisu (HTML) do rzutu komórki na ekran.
// Elementy SVG powstają raz; położenia ramek są mierzone tylko po zmianie rozmiaru,
// a w każdej klatce zmieniają się wyłącznie atrybuty (bez przeliczania układu strony).
import * as THREE from 'three';
import { fisheyeNdc } from './fisheye.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

export function createCallouts(view, svg, featured) {
  const v3 = new THREE.Vector3();
  let W = 1, H = 1;

  const items = featured.map((o) => {
    const g = el('g', {});
    const line = el('line', { stroke: '#e8fbff', 'stroke-width': 1.3, opacity: .85, style: 'filter:drop-shadow(0 0 3px #36dcea)' });
    const dot = el('circle', { r: 2.5, fill: '#36dcea' });
    const box = el('rect', { width: 20, height: 20, fill: 'rgba(0,0,0,.25)', stroke: '#fff', 'stroke-width': 1.5 });
    const pin = el('circle', { r: 3, fill: '#fff' });
    g.append(line, dot, box, pin); svg.append(g);
    return { o, box: document.getElementById(o.id), g, line, dot, rect: box, pin, r: null };
  });

  // Położenie ramek względem widoku – tylko po zmianie rozmiaru widoku lub ramek
  function measure() {
    const vr = view.getBoundingClientRect(); W = vr.width; H = vr.height;
    for (const it of items) {
      const b = it.box.getBoundingClientRect();
      it.r = { L: b.left - vr.left, T: b.top - vr.top, R: b.right - vr.left, B: b.bottom - vr.top };
    }
  }
  const ro = new ResizeObserver(measure);
  ro.observe(view); items.forEach((it) => ro.observe(it.box));
  measure();

  return function draw(camera, fish = 0) {
    if (!W || !H) return; // widok ukryty (np. wydruk) – brak wymiarów
    for (const it of items) {
      v3.copy(it.o.pos).project(camera);
      [v3.x, v3.y] = fisheyeNdc(v3.x, v3.y, fish, W / H); // przy „rybim oku” linie wskazują zniekształcone położenie
      const off = it.o.hide || v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05; // poza kadrem
      it.g.style.display = off ? 'none' : '';
      if (off) continue;
      const tx = (v3.x + 1) / 2 * W, ty = (1 - v3.y) / 2 * H, r = it.r;
      const ax = Math.min(Math.max(tx, r.L), r.R), ay = Math.min(Math.max(ty, r.T), r.B); // najbliższy punkt ramki
      it.line.setAttribute('x1', ax); it.line.setAttribute('y1', ay); it.line.setAttribute('x2', tx); it.line.setAttribute('y2', ty);
      it.dot.setAttribute('cx', ax); it.dot.setAttribute('cy', ay);
      it.rect.setAttribute('x', tx - 10); it.rect.setAttribute('y', ty - 10);
      it.pin.setAttribute('cx', tx); it.pin.setAttribute('cy', ty);
    }
  };
}
