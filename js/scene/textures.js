import * as THREE from 'three';
import { rnd, R } from './random.js';

// Proceduralna, kafelkowana tekstura reliefu (bump map) z miękkich plamek.
export function noiseTex(n, count, rmax) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < count; i++) {
    const px = rnd() * n, py = rnd() * n, r = R(1, rmax), l = rnd() < .5 ? 255 : 0;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(${l},${l},${l},.18)`); g.addColorStop(1, `rgba(${l},${l},${l},0)`);
    x.fillStyle = g;
    for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { x.beginPath(); x.arc(px + dx, py + dy, r, 0, 7); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
