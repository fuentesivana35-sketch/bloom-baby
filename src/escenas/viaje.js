// Escena de entrega: el ramo entra a la caja, la caja llega y las flores salen creciendo.
import * as THREE from 'three';
import { Ramo } from '../tres/ramo.js';
import { Caja } from '../tres/caja.js';
import { crearPlanta, RADIO, inclinacion } from '../tres/especies.js';
import { ponerLuz, sueloSombra } from '../tres/luz.js';
import { PALETA } from '../datos.js';
import { gsap } from '../comun.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function crearViaje(estado) {
  const escena = new THREE.Scene();
  const fondo = new THREE.Color(PALETA.polen);
  escena.background = fondo;
  const camara = new THREE.PerspectiveCamera(30, 1, .1, 60);
  ponerLuz(escena, { alcance: 5 });
  const suelo = sueloSombra(30, .2);
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -.05;
  escena.add(suelo);

  const ramo = new Ramo();
  const caja = new Caja();
  const brotes = new THREE.Group();
  escena.add(ramo, caja, brotes);

  const mira = V(0, 1.6, 0);
  const ojo = V(0, 2.6, 9);
  let aspecto = 1;
  let tl = null;

  function ajustar(w, h) { aspecto = w / h; }
  function cuadro() {
    // aleja la cámara en pantallas angostas para que quepa la caja
    const k = Math.max(1, 1.25 / Math.max(.3, aspecto));
    camara.position.copy(ojo).sub(mira).multiplyScalar(k).add(mira);
    camara.lookAt(mira);
  }

  function limpiarBrotes() {
    for (const p of [...brotes.children]) { brotes.remove(p); p.userData.soltar?.(); }
  }

  function vestirRamo() {
    ramo.actualizar(estado, { rapido: true });
    ramo.envolver({ rapido: true });
  }

  function dePie() {
    ramo.visible = true;
    ramo.position.set(0, 0, 0);
    ramo.rotation.set(0, 0, 0);
    ramo.scale.setScalar(.82);
  }

  const api = {
    escena, camara, cuadro, ajustar,
    // el ramo de pie, ya vestido
    reposo() {
      tl?.kill(); limpiarBrotes(); vestirRamo(); dePie();
      escena.background = fondo;
      suelo.visible = true;
      caja.visible = false;
      mira.set(0, 1.7, 0);
      ojo.set(0, 2.4, 10);
    },
    // sobre la fachada: sin fondo, el ramo en el mostrador
    mostrador() {
      api.reposo();
      escena.background = null;
      suelo.visible = false;
      mira.set(0, 2.9, 0);
      ojo.set(0, 2.9, 13);
      ramo.scale.setScalar(.82);
    },
    empacar() {
      api.reposo();
      tl = gsap.timeline();
      if (!estado.extras.caja) return tl.to({}, { duration: 1 });
      caja.visible = true;
      caja.abrir(1);
      caja.atar(0);
      caja.position.set(0, 0, 0);
      mira.set(0, 1.1, 0);
      ojo.set(0, 5.2, 8.4);
      ramo.position.set(0, 1.4, .6);
      const l = { tapa: 1, liston: 0 };
      tl.to(ramo.position, { x: -1.3, y: 2.6, z: 0, duration: .7, ease: 'flor' })
        .to(ramo.rotation, { x: -Math.PI / 2, z: -Math.PI / 2, duration: .8, ease: 'flor' }, '<')
        .to(ramo.scale, { x: .6, y: .6, z: .6, duration: .8, ease: 'flor' }, '<')
        .to(ramo.position, { y: .5, duration: .7, ease: 'power2.inOut' })
        .to(l, { tapa: 0, duration: .8, ease: 'power2.inOut', onUpdate: () => caja.abrir(l.tapa) })
        .set(ramo, { visible: false })
        .to(l, { liston: 1, duration: .9, ease: 'flor', onUpdate: () => caja.atar(l.liston) });
      return tl;
    },
    entregar() {
      tl?.kill(); limpiarBrotes();
      escena.background = fondo;
      suelo.visible = true;
      tl = gsap.timeline();
      if (!estado.extras.caja) {
        api.reposo();
        const l = { v: 0 };
        tl.fromTo(ramo.position, { y: -4 }, { y: 0, duration: 1.2, ease: 'flor' }).to(l, { v: 1, duration: .2 });
        return tl;
      }
      caja.visible = true;
      caja.atar(1);
      caja.abrir(0);
      ramo.visible = false;
      mira.set(0, 1.4, 0);
      ojo.set(0, 4.6, 9);
      const l = { tapa: 0, liston: 1 };
      tl.to(l, { liston: 0, duration: .7, onUpdate: () => caja.atar(l.liston) })
        .to(l, { tapa: 1, duration: .9, ease: 'flor', onUpdate: () => caja.abrir(l.tapa) });
      const flores = estado.flores.length ? estado.flores : [{ id: 'amapola', color: 'betabel' }];
      flores.forEach((f, i) => {
        const p = crearPlanta(f.id, f.color, 0);
        const k = (i + .5) / flores.length;
        const x = flores.length === 1 ? 0 : -1.35 + k * 2.7;
        const z = (i % 2 ? .35 : -.3);
        const y = 1.25 + (i % 3) * .28 + (i % 2 ? 0 : .25);
        p.scale.setScalar((flores.length > 6 ? .5 : .66) / RADIO[f.id]);
        p.rotation.x = inclinacion(f.id) * .72;
        p.position.set(x, .3, z);
        brotes.add(p);
        const a = { v: 0 };
        tl.to(p.position, { y, duration: 1, ease: 'flor' }, 1.1 + i * .11)
          .to(a, { v: 1, duration: 1.2, onUpdate: () => p.userData.abrir(a.v) }, 1.2 + i * .11);
      });
      return tl;
    },
    saltar() { tl?.progress(1); },
  };
  api.reposo();
  return api;
}
