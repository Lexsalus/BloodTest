// Obracające się miniatury w słowniczku (osobny renderer, działa tylko przy otwartym oknie).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createPlasmaSample } from './plasma.js';

const SIZE = 400;

export function createGlossaryThumbs(modal, cells, variants, proteins) {
  let st = null;

  function init() {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setSize(SIZE, SIZE, false); r.toneMapping = THREE.ACESFilmicToneMapping;
    const sc = new THREE.Scene();
    sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
    sc.environmentIntensity = .35;
    sc.add(new THREE.HemisphereLight(0xff8a7a, 0x200003, .5));
    const k = new THREE.DirectionalLight(0xfff1e6, 2.6); k.position.set(-3, 4, 5); sc.add(k);
    const rl = new THREE.DirectionalLight(0xff5a3a, 1.2); rl.position.set(4, -1, -4); sc.add(rl);
    const plasma = createPlasmaSample();
    // obj: co pokazać, d: odległość kamery, spin(T): obrót
    const items = [
      { obj: new THREE.Mesh(cells.rbcGeo, cells.rbcMat), d: 17, spin: (o, T) => o.rotation.set(1.0 + Math.sin(T * .5) * .25, T * .5, -.4) },
      { obj: new THREE.Mesh(cells.wbcG[0], cells.wbcMat), d: 26, spin: (o, T) => o.rotation.set(.3, T * .5, 0) },
      { obj: new THREE.Mesh(cells.pltG, cells.pltMat), d: 9, spin: (o, T) => o.rotation.set(.3, T * .5, 0) },
      { obj: plasma.group, d: 14, spin: (o, T) => { o.rotation.y = Math.sin(T * .2) * .25; plasma.update(T, 1, SIZE); } },
      // Retikulocyt, limfocyt, monocyt – warianty wyglądu ze sceny
      { obj: new THREE.Mesh(variants.c1[1].geo, variants.c1[1].mat), d: 18, spin: (o, T) => o.rotation.set(1.0 + Math.sin(T * .5) * .25, T * .5, -.4) },
      { obj: new THREE.Mesh(variants.c2[1].geo, variants.c2[1].mat), d: 20, spin: (o, T) => o.rotation.set(.3, T * .5, 0) },
      { obj: new THREE.Mesh(variants.c2[2].geo, variants.c2[2].mat), d: 31, spin: (o, T) => o.rotation.set(.3, T * .5, 0) },
      // Albumina, globulina, fibrynogen – modele z przybliżonego osocza
      ...proteins.map((p, i) => ({ obj: new THREE.Mesh(p.geo, p.mat), balls: p.geo, ribbon: p.ribbon, d: [2.7, 3, 4.8][i], spin: (o, T) => o.rotation.set(.35, T * .5, i === 2 ? .3 : 0) })),
    ];
    items.forEach((it) => sc.add(it.obj));
    const cam = new THREE.PerspectiveCamera(30, 1, .5, 200);
    // Rysowane są tylko miniatury widoczne w oknie (reszta karty jest przewinięta poza widok)
    const io = new IntersectionObserver((es) => es.forEach((e) => { e.target._it.on = e.isIntersecting; }), { root: modal.querySelector('.gg') });
    items.forEach((it, i) => { const c = document.getElementById('gt' + i); it.ctx = c.getContext('2d'); it.on = false; c._it = it; io.observe(c); });
    st = { r, sc, cam, items };
  }

  // Białka: przełącznik „Kulki / Wstążki (PDB)” w karcie – podmienia model miniatury i dopisek pod nią
  modal.addEventListener('click', (e) => {
    const b = e.target.closest('.gsty button'); if (!b) return;
    const card = b.closest('.gc'), cv = card.querySelector('canvas'), i = +cv.id.slice(2), rib = b.dataset.s === 'wstazki';
    if (!st) init();
    const it = st.items[i];
    it.obj.geometry = rib ? it.ribbon() : it.balls;
    b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const note = card.querySelector('.note');
    note.dataset.balls ??= note.textContent;
    note.textContent = rib ? `Model wstążkowy z eksperymentalnej struktury RCSB PDB ${b.parentNode.dataset.pdb} (szkielet łańcuchów: helisy jako spirale, kartki β jako strzałki).` : note.dataset.balls;
  });

  return function render(T) {
    if (!modal.open) return;
    if (!st) init();
    st.items.forEach((it) => {
      if (!it.on) return;
      st.items.forEach((x) => x.obj.visible = x === it);
      it.spin(it.obj, T);
      st.cam.position.set(0, 0, it.d); st.cam.lookAt(0, 0, 0);
      st.r.render(st.sc, st.cam);
      it.ctx.clearRect(0, 0, SIZE, SIZE);
      it.ctx.drawImage(st.r.domElement, 0, 0);
    });
  };
}
