// Obiektyw „rybie oko” jako udawany zoom: środek kadru powiększony, brzegi ściśnięte, rogi bez zmian.
// Punkt widoczny w miejscu q (względem środka, w jednostkach połowy przekątnej) pokazuje scenę z miejsca q·(1 − s + s·|q|²);
// s = 0 – zwykły obraz, s = 0,5 – środek powiększony 2×.
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export function createFisheyePass() {
  const pass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, s: { value: 0 }, aspect: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float s; uniform float aspect; varying vec2 vUv;
      void main() {
        vec2 a = vec2(aspect, 1.0), p = (vUv - .5) * a;
        float D = length(a) * .5;
        vec2 q = p / D;
        vec2 src = q * (1.0 - s + s * dot(q, q)) * D / a + .5;
        gl_FragColor = texture2D(tDiffuse, src);
      }`,
  });
  pass.enabled = false;
  return pass;
}

// Położenie na ekranie (NDC −1..1) punktu sceny o rzucie (x, y) po zniekształceniu – dla linii odnośników
export function fisheyeNdc(x, y, s, aspect) {
  if (s <= 0) return [x, y];
  const D = Math.hypot(aspect, 1) * .5;
  const px = x * .5 * aspect / D, py = y * .5 / D, P = Math.hypot(px, py);
  if (P === 0) return [x, y];
  // r·(1 − s + s·r²) = P – rozwiązanie metodą Newtona
  let r = P;
  for (let i = 0; i < 8; i++) r -= (r * (1 - s + s * r * r) - P) / (1 - s + 3 * s * r * r);
  const k = r / P;
  return [x * k, y * k];
}

// Odwrotnie: punkt ekranu (NDC) → miejsce w obrazie sceny, które jest tam pokazane (to samo przeliczenie co shader) –
// do wybierania obiektów kliknięciem przy włączonym „rybim oku”
export function fisheyeSourceNdc(x, y, s, aspect) {
  if (s <= 0) return [x, y];
  const D = Math.hypot(aspect, 1) * .5;
  const qx = x * .5 * aspect / D, qy = y * .5 / D, k = 1 - s + s * (qx * qx + qy * qy);
  return [x * k, y * k];
}
