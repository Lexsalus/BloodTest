// Pomijanie pojedynczych komórek i białek tła poza kadrem. Three.js odrzuca tylko całą grupę (InstancedMesh) naraz,
// więc do karty graficznej trafiały wszystkie sztuki, także te za kamerą i z boku. Kamera ustawiona – update(), potem sees().
import * as THREE from 'three';

export function createCuller(camera) {
  const fr = new THREE.Frustum(), m = new THREE.Matrix4(), s = new THREE.Sphere();
  return {
    update() {
      camera.updateMatrixWorld();
      fr.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    },
    sees(p, r) { s.center.copy(p); s.radius = r; return fr.intersectsSphere(s); },
  };
}

// Promień kuli otaczającej geometrię (dla skali 1)
export function geoRadius(g) {
  if (!g.boundingSphere) g.computeBoundingSphere();
  return g.boundingSphere.center.length() + g.boundingSphere.radius;
}
