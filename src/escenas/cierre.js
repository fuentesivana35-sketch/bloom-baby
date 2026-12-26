// Cierre: el jardín completo, visto desde arriba, se abre con el scroll.
import * as THREE from 'three';
import { crearCantero, RADIO } from '../tres/especies.js';
import { ponerLuz } from '../tres/luz.js';
import { azar } from '../tres/petalos.js';
import { motor } from '../tres/motor.js';
import { FLORES, PALETA } from '../datos.js';
import { acotar } from '../comun.js';

export function crearCierre(leer) {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(PALETA.tallo);
  const camara = new THREE.PerspectiveCamera(30, 1, .1, 60);
  camara.position.set(0, 0, 16);
  ponerLuz(escena, { alcance: 10 });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshLambertMaterial({ color: '#0c3326' }));
  fondo.position.z = -1.4;
  fondo.receiveShadow = true;
  escena.add(fondo);
  const grupo = new THREE.Group();
  escena.add(grupo);
  const dummy = new THREE.Object3D();
  let canteros = [];
  let ultimo = -1;

  function plantar(ancho, alto) {
    for (const c of canteros) { grupo.remove(c.malla); c.malla.geometry.dispose(); }
    const r = azar(5);
    const paso = motor.calidad > 0 ? 1.3 : 1.65;
    const sitios = [];
    for (let y = -alto - .5; y <= alto + .5; y += paso * .86) {
      const fila = Math.round(y / paso);
      for (let x = -ancho - .5 + (fila % 2) * paso * .5; x <= ancho + .5; x += paso) sitios.push([x + (r() - .5) * .4, y + (r() - .5) * .4]);
    }
    const tipos = FLORES.filter((f) => f.id !== 'hortensia' || motor.calidad > 1);
    const porTipo = Math.ceil(sitios.length / tipos.length);
    canteros = tipos.map((f) => { const c = crearCantero(f.id, f.colores[0], porTipo); c.n = 0; c.puntos = []; grupo.add(c.malla); return c; });
    sitios.forEach(([x, y], k) => {
      const i = (k * 7 + Math.floor(k / 5)) % canteros.length;
      let c = canteros[i];
      if (c.n >= porTipo) c = canteros.find((q) => q.n < porTipo);
      const id = tipos[canteros.indexOf(c)].id;
      dummy.position.set(x, y, r() * .5);
      dummy.rotation.set(Math.PI / 2 + (r() - .5) * .35, (r() - .5) * .35, 0);
      dummy.rotateY(r() * 6.28);
      dummy.scale.setScalar((.72 + r() * .25) / RADIO[id]);
      dummy.updateMatrix();
      c.malla.setMatrixAt(c.n, dummy.matrix);
      // primero las del centro
      c.puntos.push(Math.min(1, Math.hypot(x / ancho, y / alto) / 1.4) * .6 + r() * .15);
      c.n++;
    });
    canteros.forEach((c) => { c.malla.count = c.n; c.malla.instanceMatrix.needsUpdate = true; });
    ultimo = -1;
  }

  function ajustar(w, h) {
    const alto = 16 * Math.tan(THREE.MathUtils.degToRad(15));
    plantar(alto * (w / h), alto);
  }
  function cuadro() {
    const p = leer();
    if (Math.abs(p - ultimo) < .003) return;
    ultimo = p;
    for (const c of canteros) {
      c.puntos.forEach((q, i) => c.abre.setX(i, acotar((p * 1.15 - q) / .35)));
      c.abre.needsUpdate = true;
    }
  }
  return { escena, camara, cuadro, ajustar, calidad: () => {} };
}
