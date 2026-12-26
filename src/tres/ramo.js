// El ramo vivo: cabezas en cúpula, tallos, compañía, envoltura y listón.
import * as THREE from 'three';
import { crearPlanta, RADIO } from './especies.js';
import { Envoltura, Liston } from './envoltura.js';
import { gsap, acotar } from '../comun.js';
import { TAM } from '../logica.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ARRIBA = V(0, 1, 0);
const CENTRO = V(0, 3.0, 0);
const EJE = V(0, .5, .87).normalize();
const DIS = { 1: { radio: 0, cabeza: .92, escala: .8 }, 3: { radio: .66, cabeza: .72, escala: .86 }, 6: { radio: .95, cabeza: .63, escala: .93 }, 10: { radio: 1.2, cabeza: .56, escala: 1 } };
const tallo = new THREE.CylinderGeometry(.03, .036, 1, 6);
const matTallo = new THREE.MeshLambertMaterial({ color: '#2F6B4A' });

// lugar i de n sobre la cúpula
function lugar(i, n) {
  const { radio } = DIS[n];
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), EJE);
  let x = 0, y = 0;
  if (n > 1) {
    const k = n === 3 ? 1 : Math.sqrt((i + .35) / (n - .3));
    const a = n === 3 ? Math.PI / 2 + i * Math.PI * 2 / 3 : i * 2.399963 + 1.2;
    x = Math.cos(a) * radio * k;
    y = Math.sin(a) * radio * k * .86;
  }
  const hondo = radio ? Math.cos(Math.min(1, Math.hypot(x, y) / radio) * 1.2) * radio * .55 : .15;
  const pos = V(x, y, hondo).applyQuaternion(q).add(CENTRO);
  const cara = V(x * .55, y * .55, 1).normalize().applyQuaternion(q);
  return { pos, cara };
}

function orientar(mesh, id, cara) {
  const n = cara.clone();
  if (id === 'tulipan') n.lerp(ARRIBA, .72).normalize();
  if (id === 'protea') n.lerp(ARRIBA, .25).normalize();
  mesh.quaternion.setFromUnitVectors(ARRIBA, n);
  // orquídea y lirio miran al frente sin ponerse de cabeza
  if (id === 'orquidea') mesh.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(ARRIBA, 0));
}

function ponerTallo(m, a, b) {
  const d = b.clone().sub(a);
  m.position.copy(a).addScaledVector(d, .5);
  m.scale.set(1, d.length(), 1);
  m.quaternion.setFromUnitVectors(ARRIBA, d.normalize());
}

export class Ramo extends THREE.Group {
  constructor() {
    super();
    this.cuerpo = new THREE.Group();
    this.add(this.cuerpo);
    this.flores = []; // { clave, malla, tallos }
    this.ramas = new Map();
    this.hoja = new Envoltura();
    this.liston = new Liston();
    this.papel = new THREE.Group();
    this.papel.add(this.hoja, this.liston);
    this.papel.visible = false;
    this.cuerpo.add(this.papel);
    this.n = 1;
    this.envuelto = false;
  }

  nuevoTallo(punta, i) {
    const g = new THREE.Group();
    const a = i * 2.4;
    const nudo = V(Math.cos(a) * .09, 1.15, Math.sin(a) * .09);
    const pie = V(-nudo.x * 2.2, -.55, -nudo.z * 2.2);
    for (const [p, q] of [[pie, nudo], [nudo, punta]]) {
      const m = new THREE.Mesh(tallo, matTallo);
      ponerTallo(m, p, q);
      m.castShadow = true;
      g.add(m);
    }
    return g;
  }

  // desde: punto (coordenadas del mundo) de donde llega volando la flor nueva
  actualizar(estado, { desde = null, rapido = false } = {}) {
    const n = estado.tam ? TAM[estado.tam].flores : 1;
    const cambioTam = n !== this.n;
    this.n = n;
    const d = DIS[n];
    gsap.to(this.cuerpo.scale, { x: d.escala, y: d.escala, z: d.escala, duration: rapido ? 0 : 1.2, ease: 'flor' });

    for (let i = 0; i < Math.max(n, this.flores.length); i++) {
      const actual = this.flores[i];
      if (i >= n) { this.quitar(actual); continue; }
      const f = estado.flores[i];
      // los lugares sin flor muestran un botón cerrado
      const id = f ? f.id : 'tulipan';
      const color = f ? f.color : '#5E9C76';
      const clave = id + color + (f ? '' : '-boton') + n;
      if (actual?.clave === clave) continue;
      const { pos, cara } = lugar(i, n);
      const radio = f ? d.cabeza * (id === 'hortensia' ? 1.12 : id === 'alstroemeria' ? 1.1 : 1) : d.cabeza * .42;
      const escala = radio / RADIO[id];
      if (actual) this.quitar(actual);
      const malla = crearPlanta(id, color, 0);
      orientar(malla, id, f ? cara : cara.clone().lerp(ARRIBA, .5).normalize());
      malla.scale.setScalar(escala);
      malla.position.copy(pos);
      const tallos = this.nuevoTallo(pos.clone().addScaledVector(cara, -.12), i);
      this.cuerpo.add(tallos, malla);
      const item = { clave, malla, tallos, real: !!f };
      this.flores[i] = item;
      const meta = f ? 1 : .02;
      const nueva = !!(f && desde && i === estado.flores.length - 1);
      // la flor cortada vuela ya abierta
      const avance = { v: nueva ? .8 : 0 };
      if (rapido) { malla.userData.abrir(meta); continue; }
      malla.userData.abrir(avance.v);
      if (nueva) {
        const ini = this.cuerpo.worldToLocal(desde.clone());
        tallos.visible = false;
        const t = { k: 0 };
        gsap.to(t, {
          k: 1, duration: 1.1, ease: 'flor',
          onUpdate: () => {
            malla.position.lerpVectors(ini, pos, t.k);
            malla.position.z += Math.sin(t.k * Math.PI) * 1.2;
            malla.position.y += Math.sin(t.k * Math.PI) * .6;
          },
          onComplete: () => { tallos.visible = true; },
        });
      }
      gsap.to(avance, { v: meta, duration: 1.2, delay: nueva ? .35 : cambioTam ? i * .11 : 0, ease: 'power1.inOut', onUpdate: () => malla.userData.abrir(avance.v) });
    }
    this.flores.length = n;
    this.compania(estado, rapido);
    this.hoja.vestir(estado.papel);
    this.liston.vestir(estado.liston);
  }

  quitar(item) {
    if (!item) return;
    this.cuerpo.remove(item.malla, item.tallos);
    item.malla.userData.soltar();
  }

  // Cada manojo son varias varas; su número y su largo crecen con el tamaño del ramo.
  compania(estado, rapido) {
    const n = this.n;
    const d = DIS[n];
    const borde = d.radio + d.cabeza * .7; // contorno de la cúpula de flores
    const follaje = new Set(['eucalipto', 'ruscus', 'helecho', 'olivo']);
    const quiero = new Map();
    let fi = 0, ai = 0;
    const varasHoja = { 1: 2, 3: 3, 6: 4, 10: 5 }[n];
    const varasFlor = { 1: 2, 3: 2, 6: 3, 10: 4 }[n];
    for (const [id, cant] of Object.entries(estado.compania)) {
      const hoja = follaje.has(id);
      for (let k = 0; k < cant; k++) {
        for (let j = 0; j < (hoja ? varasHoja : varasFlor); j++) quiero.set(`${id}:${k}:${j}:${n}`, { id, hoja, i: hoja ? fi++ : ai++ });
      }
    }
    for (const [clave, g] of this.ramas) {
      if (quiero.has(clave)) continue;
      this.cuerpo.remove(g);
      g.userData.planta.userData.soltar();
      this.ramas.delete(clave);
    }
    const giro = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), EJE);
    for (const [clave, { id, hoja, i }] of quiero) {
      if (this.ramas.has(clave)) continue;
      const lado = i % 2 ? -1 : 1;
      const r = (i * .618 + .13) % 1;
      let dir, punta, k;
      if (hoja) {
        // el follaje forma un collar detrás de las flores y asoma por todo el contorno
        const a = lado * (.3 + r * 1.45);
        dir = V(Math.sin(a), Math.cos(a), -.12).normalize();
        k = borde * .42 + .28;
        punta = CENTRO.clone().addScaledVector(dir, borde + .22 + (i % 3) * .08);
        punta.z -= .3;
      } else {
        // los acompañantes rellenan entre las flores: unos al borde y otros dentro
        const a = lado * (.15 + r * 1.55);
        const lejos = i % 3 === 2 ? .55 : 1.02;
        const x = Math.sin(a) * borde * lejos;
        const y = Math.cos(a) * borde * lejos * .86;
        punta = V(x, y, borde * (1.05 - lejos * .55)).applyQuaternion(giro).add(CENTRO);
        dir = V(x * .7, 1, .35).normalize();
        k = d.cabeza * .5 + .3;
      }
      const planta = crearPlanta(id, '', 0);
      planta.quaternion.setFromUnitVectors(ARRIBA, dir);
      planta.rotateY((r - .5) * .8);
      planta.scale.setScalar(k);
      // la punta de la vara (o su cabeza) queda en el sitio calculado
      planta.position.copy(punta).addScaledVector(dir, -k * (hoja ? .9 : .38));
      const g = new THREE.Group();
      const pie = planta.position.clone().addScaledVector(dir, -k * (hoja ? .85 : .7));
      const nudo = V(lado * .05, 1.15, 0);
      const vara = new THREE.Mesh(tallo, matTallo);
      ponerTallo(vara, nudo, pie);
      vara.scale.x = vara.scale.z = .45;
      g.add(planta, vara);
      g.userData.planta = planta;
      this.cuerpo.add(g);
      this.ramas.set(clave, g);
      const av = { v: 0 };
      if (rapido) planta.userData.abrir(1);
      else gsap.to(av, { v: 1, duration: 1.2, delay: (i % 5) * .08, ease: 'power1.inOut', onUpdate: () => planta.userData.abrir(av.v) });
    }
  }

  // ---------- vestir ----------
  envolver({ rapido = false } = {}) {
    this.envuelto = true;
    this.papel.visible = true;
    this.tl?.kill();
    const e = this.hoja.estado;
    const l = { v: this.liston.avance };
    const formar = () => this.hoja.formar(e);
    if (rapido) {
      Object.assign(e, { doblez: 1, izq: 1, der: 1 });
      formar();
      this.liston.anudar(1);
      return null;
    }
    this.tl = gsap.timeline()
      .to(e, { doblez: 1, duration: .7, ease: 'power2.inOut', onUpdate: formar })
      .to(e, { izq: 1, duration: 1.05, ease: 'power2.inOut', onUpdate: formar }, '+=.1')
      .to(e, { der: 1, duration: 1.05, ease: 'power2.inOut', onUpdate: formar }, '-=.3')
      .to(l, { v: 1, duration: 1.3, ease: 'power1.inOut', onUpdate: () => this.liston.anudar(l.v) });
    return this.tl;
  }

  // al cambiar de papel o listón: se abre un poco y vuelve a cerrarse
  revestir() {
    if (!this.envuelto) return this.envolver();
    this.tl?.kill();
    const e = this.hoja.estado;
    const formar = () => this.hoja.formar(e);
    this.liston.anudar(0);
    const l = { v: 0 };
    this.tl = gsap.timeline()
      .to(e, { izq: .2, der: .2, doblez: 1, duration: .4, ease: 'power2.in', onUpdate: formar })
      .to(e, { izq: 1, duration: .7, ease: 'power2.out', onUpdate: formar })
      .to(e, { der: 1, duration: .7, ease: 'power2.out', onUpdate: formar }, '-=.35')
      .to(l, { v: 1, duration: 1, onUpdate: () => this.liston.anudar(l.v) });
    return this.tl;
  }

  desenvolver() {
    if (!this.envuelto) return;
    this.envuelto = false;
    this.tl?.kill();
    const e = this.hoja.estado;
    this.liston.anudar(0);
    this.tl = gsap.timeline({ onComplete: () => { this.papel.visible = false; } })
      .to(e, { izq: 0, der: 0, doblez: 0, duration: .6, ease: 'power2.inOut', onUpdate: () => this.hoja.formar(e) });
  }

  soltar() {
    this.flores.forEach((f) => this.quitar(f));
    this.flores = [];
  }
}

export const acotado = acotar;
