// Obracające się miniatury modeli w słowniczku (osobny renderer, działa tylko przy otwartym oknie).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SIZE = 400;
const DIST = [17, 26, 9]; // odległość kamery: erytrocyt, leukocyt, trombocyt

export function createGlossaryThumbs(modal, cells) {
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
    const ms = [new THREE.Mesh(cells.rbcGeo, cells.rbcMat), new THREE.Mesh(cells.wbcG[0], cells.wbcMat), new THREE.Mesh(cells.pltG, cells.pltMat)];
    ms.forEach((m) => sc.add(m));
    const cam = new THREE.PerspectiveCamera(30, 1, .5, 200);
    const ctx = [0, 1, 2].map((i) => document.getElementById('gt' + i).getContext('2d'));
    st = { r, sc, ms, cam, ctx };
  }

  return function render(T) {
    if (!modal.classList.contains('open')) return;
    if (!st) init();
    st.ms.forEach((m, i) => {
      st.ms.forEach((x, j) => x.visible = i === j);
      m.rotation.set(i === 0 ? 1.0 + Math.sin(T * .5) * .25 : .3, T * .5, i === 0 ? -.4 : 0);
      st.cam.position.set(0, 0, DIST[i]); st.cam.lookAt(0, 0, 0);
      st.r.render(st.sc, st.cam);
      st.ctx[i].clearRect(0, 0, SIZE, SIZE);
      st.ctx[i].drawImage(st.r.domElement, 0, 0);
    });
  };
}
