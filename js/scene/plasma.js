// Osocze: złote, falujące wstęgi (shader fbm) i migoczące drobinki.
import * as THREE from 'three';
import { rnd, R } from './random.js';

const NOISE = `uniform float seuaskbx;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*seuaskbx);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}`;

const RIBBON_VS = `uniform float t;varying vec2 vU;varying float vD;
void main(){vU=uv;vec3 p=position;
 p.z+=sin(p.x*.06+t*.5)*4.+cos(p.x*.11-t*.3)*2.;
 p.y+=sin(p.x*.05+t*.4+uv.y*3.)*2.5;
 vec4 mv=modelViewMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`;

const RIBBON_FS = NOISE + `uniform float t;varying vec2 vU;varying float vD;
void main(){float s=fbm(vec2(vU.x*7.-t*.12,vU.y*4.+fbm(vec2(vU.x*3.,t*.05))*2.));
 float st=pow(smoothstep(.35,.95,s),1.6);
 float e=sin(3.1416*vU.y)*smoothstep(0.,.15,vU.x)*smoothstep(1.,.85,vU.x);
 vec3 c=mix(vec3(1.,.42,.02),vec3(1.,.82,.3),st);float f=exp(-vD*.008);
 gl_FragColor=vec4(c*(st*2.+.1)*e*f*.9,1.);}`;

const SPARK_VS = `uniform float t,pr,hp;attribute float sz,ph;varying float vA;
void main(){vec3 p=position;
 p.x=mod(p.x+t*(1.5+sz)+110.,220.)-110.;
 p.y+=sin(t*.6+ph)*1.2;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=sz*hp*pr/-mv.z;
 vA=(.55+.45*sin(t*2.+ph*3.))*exp(mv.z*.007);gl_Position=projectionMatrix*mv;}`;

const SPARK_FS = `varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vec3(1.,.78,.35)*a*a*vA*1.6,1.);}`;

// [x, y, z, obrót, szerokość, wysokość]
const RIBBONS = [[0, -15, -34, .15, 90, 22], [-20, -20, -60, -.1, 120, 26], [15, -8, -80, .25, 130, 30], [-10, -28, -46, 0, 100, 18], [30, -24, -110, -.2, 150, 34], [-35, -4, -120, .1, 140, 26], [-30, -18, -28, .05, 60, 14]];

const sparkMaterial = (vs) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, pr: { value: 1 }, hp: { value: 600 } }, vertexShader: vs, fragmentShader: SPARK_FS });

export function createPlasma(scene, NS = 2200) {
  const ribMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, seuaskbx: { value: 47123.9183 } }, vertexShader: RIBBON_VS, fragmentShader: RIBBON_FS });
  for (const [x, y, z, r, w, hh] of RIBBONS) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh, 140, 16), ribMat);
    m.position.set(x, y, z); m.rotation.set(-1.15, 0, r); scene.add(m);
  }

  // Drobinki płynące z prądem
  const sp = new Float32Array(NS * 3), sz = new Float32Array(NS), ph = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { sp.set([R(-110, 110), R(-50, 30) * (rnd() < .6 ? .6 : 1) - 8, R(-160, -12)], i * 3); sz[i] = R(.15, .7) * (rnd() < .06 ? 3 : 1); ph[i] = R(0, 6.3); }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sg.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
  sg.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const spMat = sparkMaterial(SPARK_VS);
  scene.add(new THREE.Points(sg, spMat));

  // Świecące skupisko – cel odnośnika „Osocze” (bez przesuwania z prądem)
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 60 }, () => [R(-3, 3), R(-1.2, 1.2), R(-2, 2)]).flat(), 3));
  gg.setAttribute('sz', new THREE.Float32BufferAttribute(Array.from({ length: 60 }, () => R(.2, .9)), 1));
  gg.setAttribute('ph', new THREE.Float32BufferAttribute(Array.from({ length: 60 }, () => R(0, 6)), 1));
  const glow = new THREE.Points(gg, sparkMaterial(SPARK_VS.replace('p.x=mod(p.x+t*(1.5+sz)+110.,220.)-110.;', '')));
  scene.add(glow);

  const sparkMats = [spMat, glow.material];
  return {
    glow,
    update(T) { ribMat.uniforms.t.value = T; sparkMats.forEach((m) => m.uniforms.t.value = T); },
    resize(pixelRatio, height) { sparkMats.forEach((m) => { m.uniforms.pr.value = pixelRatio; m.uniforms.hp.value = height * .9; }); },
  };
}

// Mała próbka osocza (jedna wstęga + drobinki) – do miniatury w słowniczku
export function createPlasmaSample() {
  const group = new THREE.Group();
  const ribMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, seuaskbx: { value: 47123.9183 } }, vertexShader: RIBBON_VS, fragmentShader: RIBBON_FS });
  for (const [y, z, r] of [[-1.5, 0, -.5], [2.5, -4, -.75]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 13, 100, 12), ribMat);
    m.position.set(0, y, z); m.rotation.set(r, 0, .12); group.add(m);
  }
  const N = 260, pos = [], sz = [], ph = [];
  for (let i = 0; i < N; i++) { pos.push(R(-14, 14), R(-8, 8), R(-6, 6)); sz.push(R(.12, .5) * (rnd() < .08 ? 2.5 : 1)); ph.push(R(0, 6.3)); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('sz', new THREE.Float32BufferAttribute(sz, 1));
  g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1));
  const spMat = sparkMaterial(SPARK_VS.replace('p.x=mod(p.x+t*(1.5+sz)+110.,220.)-110.;', 'p.x=mod(p.x+t*(1.+sz)+14.,28.)-14.;'));
  group.add(new THREE.Points(g, spMat));
  return { group, update(T, pixelRatio, height) { ribMat.uniforms.t.value = T; spMat.uniforms.t.value = T; spMat.uniforms.pr.value = pixelRatio; spMat.uniforms.hp.value = height * .9; } };
}
