// Una sola luz lateral desde arriba a la izquierda, con sombras largas.
import * as THREE from 'three';

export function ponerLuz(escena, { alcance = 6, sombras = true, mapa = 1024 } = {}) {
  const ambiente = new THREE.HemisphereLight('#fffaf2', '#c9b7ad', 1.75);
  const sol = new THREE.DirectionalLight('#fff3e2', 2.1);
  sol.position.set(-6, 7, 5);
  sol.castShadow = sombras;
  sol.shadow.mapSize.set(mapa, mapa);
  const c = sol.shadow.camera;
  c.left = c.bottom = -alcance;
  c.right = c.top = alcance;
  c.near = 1;
  c.far = 30;
  sol.shadow.bias = -.0012;
  sol.shadow.normalBias = .02;
  sol.shadow.radius = 4;
  escena.add(ambiente, sol, sol.target);
  return { ambiente, sol };
}

// Plano invisible que solo recibe sombra.
export function sueloSombra(tam = 60, opacidad = .22) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.ShadowMaterial({ opacity: opacidad }));
  m.receiveShadow = true;
  return m;
}
