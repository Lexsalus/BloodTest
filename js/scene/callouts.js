// Linie odnośników: od ramki opisu (HTML) do rzutu komórki na ekran.
import * as THREE from 'three';

export function createCallouts(view, svg) {
  const v3 = new THREE.Vector3();
  return function draw(camera, featured) {
    const vr = view.getBoundingClientRect();
    let s = '';
    for (const o of featured) {
      v3.copy(o.pos).project(camera);
      if (v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05) continue; // poza kadrem
      const tx = (v3.x + 1) / 2 * vr.width, ty = (1 - v3.y) / 2 * vr.height;
      const b = document.getElementById(o.id).getBoundingClientRect();
      const L = b.left - vr.left, T = b.top - vr.top, Rr = L + b.width, B = T + b.height;
      const ax = Math.min(Math.max(tx, L), Rr), ay = Math.min(Math.max(ty, T), B); // najbliższy punkt ramki
      s += `<line x1="${ax}" y1="${ay}" x2="${tx}" y2="${ty}" stroke="#e8fbff" stroke-width="1.3" opacity=".85" style="filter:drop-shadow(0 0 3px #36dcea)"/>`
        + `<circle cx="${ax}" cy="${ay}" r="2.5" fill="#36dcea"/>`
        + `<rect x="${tx - 10}" y="${ty - 10}" width="20" height="20" fill="rgba(0,0,0,.25)" stroke="#fff" stroke-width="1.5"/>`
        + `<circle cx="${tx}" cy="${ty}" r="3" fill="#fff"/>`;
    }
    svg.innerHTML = s;
  };
}
