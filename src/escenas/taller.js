// Escena del armador: el ramo al centro y el jardín cerrado alrededor.
import * as THREE from 'three';
import { Ramo } from '../tres/ramo.js';
import { Caja } from '../tres/caja.js';
import { crearPlanta, RADIO, inclinacion } from '../tres/especies.js';
import { ponerLuz, sueloSombra } from '../tres/luz.js';
import { texturaPapel } from '../tres/petalos.js';
import { FLORES, PALETA } from '../datos.js';
import { gsap, acotar } from '../comun.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function extras() {
  const g = new THREE.Group();
  const papel = (c) => new THREE.MeshLambertMaterial({ color: c, map: texturaPapel() });
  const caja = (w, h, d, m, x, y, z) => {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    malla.position.set(x, y, z);
    malla.castShadow = true;
    return malla;
  };
  const florero = new THREE.Group();
  const perfil = [[0, 0], [.34, 0], [.46, .22], [.44, .5], [.24, .82], [.22, 1.05], [.3, 1.2]].map(([x, y]) => new THREE.Vector2(x, y));
  florero.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 24), new THREE.MeshPhongMaterial({ color: '#cfeee4', transparent: true, opacity: .5, shininess: 90, specular: '#ffffff', side: THREE.DoubleSide, depthWrite: false })));
  const tarjeta = new THREE.Group();
  tarjeta.add(caja(.85, .6, .04, papel(PALETA.talco), 0, .3, 0), caja(.85, .1, .045, papel(PALETA.betabel), 0, .55, 0));
  for (let i = 0; i < 3; i++) tarjeta.add(caja(.55 - i * .1, .03, .045, papel(PALETA.tallo), -.02 - i * .05, .36 - i * .11, 0));
  const chocolates = new THREE.Group();
  chocolates.add(caja(.95, .22, .7, papel(PALETA.betabel), 0, .11, 0));
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), papel('#4A2618'));
    b.position.set(-.28 + (i % 3) * .28, .24, -.15 + Math.floor(i / 3) * .3);
    b.scale.y = .65;
    b.castShadow = true;
    chocolates.add(b);
  }
  const sorpresa = new Caja();
  sorpresa.scale.setScalar(.34);
  sorpresa.abrir(.9);
  g.add(florero, tarjeta, chocolates, sorpresa);
  g.partes = { florero, tarjeta, chocolates, caja: sorpresa };
  return g;
}

export function crearTaller(el, { alApuntar }) {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(PALETA.rocio);
  const camara = new THREE.PerspectiveCamera(30, 1, .1, 60);
  ponerLuz(escena, { alcance: 5 });
  const fondo = sueloSombra(40, .18);
  fondo.position.z = -1.9;
  escena.add(fondo);
  const ramo = new Ramo();
  escena.add(ramo);
  const cosas = extras();
  escena.add(cosas);

  // ---------- jardín ----------
  const jardin = FLORES.map((f, i) => {
    const g = new THREE.Group();
    const planta = crearPlanta(f.id, f.colores[0], .82);
    planta.rotation.x = inclinacion(f.id);
    planta.scale.setScalar(1 / RADIO[f.id]);
    const verde = new THREE.MeshLambertMaterial({ color: '#2F6B4A', map: texturaPapel() });
    const tallo = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, 1.25, 8), verde);
    tallo.position.set(0, -.75, -.35);
    g.add(tallo, planta);
    for (const s of [-1, 1]) {
      const hoja = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), verde);
      hoja.scale.set(.42, .15, .04);
      hoja.position.set(s * .36, -.98, -.3);
      hoja.rotation.z = s * .62;
      g.add(hoja);
    }
    g.visible = false;
    escena.add(g);
    return { f, i, g, planta, color: f.colores[0], a: { v: .82, k: 1 }, base: V(), tam: .25 };
  });

  let activo = null;
  let verJardin = 0;
  const vista = { movil: false, h: 700, medio: 2.4, ancho: 2.4, cy: 2.1, desliz: 0, deslizMeta: 0, filtro: null };

  function abrirFlor(j, si) {
    gsap.to(j.a, { v: si ? 1 : .82, k: si ? 1.16 : 1, duration: 1.2, ease: 'flor', overwrite: true, onUpdate: () => j.planta.userData.abrir(j.a.v) });
  }
  function apuntar(id, origen = 'panel') {
    const j = jardin.find((x) => x.f.id === id) || null;
    if (j === activo) return;
    if (activo) abrirFlor(activo, false);
    activo = j;
    if (j) {
      abrirFlor(j, true);
      if (vista.movil && origen === 'panel') vista.deslizMeta = lista().indexOf(j);
    }
  }
  const lista = () => jardin.filter((j) => !vista.filtro || j.f.nivel === vista.filtro);

  function acomodar() {
    const d = camara.position.z;
    const medio = d * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    const ancho = medio * camara.aspect;
    Object.assign(vista, { medio, ancho });
    const l = lista();
    for (const j of jardin) j.enLista = l.includes(j);
    if (vista.movil) return;
    // una columna a cada lado; arriba queda libre el menú y abajo la etiqueta
    const unidad = medio * 2 / vista.h;
    const arriba = camara.position.y + medio - unidad * 96;
    const abajo = camara.position.y - medio + unidad * 205;
    const porLado = Math.ceil(l.length / 2);
    const paso = (arriba - abajo) / porLado;
    l.forEach((j, i) => {
      const izq = i < porLado;
      const k = izq ? i : i - porLado;
      j.tam = Math.min(.46, paso * .36, ancho * .15);
      const x = ancho - j.tam - .42;
      j.base.set((izq ? -1 : 1) * x, arriba - paso * (k + .42), .2);
    });
  }

  function ajustar(w, h) {
    vista.movil = innerWidth < 900;
    vista.h = h;
    const alto = 5.6;
    camara.fov = 30;
    // que quepa el ramo completo también en escenas angostas
    const porAncho = 3.9 / Math.max(.2, w / h);
    const altoFinal = Math.max(alto, porAncho);
    // se mira un poco más arriba del ramo para que el menú no lo tape
    vista.cy = vista.movil ? 2.9 : 2.75;
    camara.position.set(0, vista.cy, altoFinal / 2 / Math.tan(THREE.MathUtils.degToRad(15)));
    camara.lookAt(0, vista.cy, 0);
    camara.aspect = w / h;
    acomodar();
  }

  const proy = V();
  function enPantalla(mundo) {
    proy.copy(mundo).project(camara);
    return { x: (proy.x + 1) / 2 * el.clientWidth, y: (1 - proy.y) / 2 * el.clientHeight };
  }

  function cuadro() {
    vista.desliz += (vista.deslizMeta - vista.desliz) * .14;
    const l = vista.movil ? lista() : null;
    for (const j of jardin) {
      const ver = verJardin && j.enLista;
      let x = j.base.x, y = j.base.y, z = j.base.z, t = j.tam;
      if (vista.movil && ver) {
        const k = l.indexOf(j) - vista.desliz;
        t = .4;
        x = k * 1.15;
        y = vista.cy - vista.medio + .92;
        z = 1;
      }
      j.g.visible = !!ver && Math.abs(x) < vista.ancho + 1;
      if (!j.g.visible) continue;
      j.g.position.set(x, y, z + (j === activo ? .4 : 0));
      j.g.scale.setScalar(t * j.a.k);
    }
    if (alApuntar) alApuntar(activo && verJardin ? { flor: activo.f, ...enPantalla(activo.g.position), tam: activo.tam } : null);
  }

  // ---------- puntero: apuntar y deslizar, sin atrapar el scroll ----------
  let arrastre = null;
  function cercana(e) {
    const r = el.getBoundingClientRect();
    let mejor = null, dist = 46;
    for (const j of jardin) {
      if (!j.g.visible) continue;
      const p = enPantalla(j.g.position);
      const d = Math.hypot(p.x - (e.clientX - r.left), p.y - (e.clientY - r.top));
      if (d < dist) { dist = d; mejor = j; }
    }
    return mejor;
  }
  el.addEventListener('pointerdown', (e) => { arrastre = { x: e.clientX, d: vista.deslizMeta, movido: false }; });
  el.addEventListener('pointermove', (e) => {
    if (e.target.closest('.etiqueta')) return;
    if (arrastre && vista.movil) {
      const dx = e.clientX - arrastre.x;
      if (Math.abs(dx) > 8) arrastre.movido = true;
      vista.deslizMeta = acotar(arrastre.d - dx / 80, 0, lista().length - 1);
      return;
    }
    if (e.pointerType === 'mouse') {
      const j = cercana(e);
      if (j) apuntar(j.f.id, 'escena');
      el.style.cursor = j ? 'pointer' : '';
    }
  });
  const fin = () => { arrastre = null; };
  el.addEventListener('pointercancel', fin);
  el.addEventListener('pointerup', (e) => {
    if (e.target.closest('.etiqueta')) return fin();
    if (arrastre && !arrastre.movido) {
      const j = cercana(e);
      if (j) apuntar(j.f.id, 'escena');
    }
    fin();
  });

  return {
    escena, camara, cuadro, ajustar, ramo,
    apuntar,
    color(id, color) {
      const j = jardin.find((x) => x.f.id === id);
      if (!j || j.color === color) return;
      j.color = color;
      const nueva = crearPlanta(id, color, j.a.v);
      nueva.rotation.copy(j.planta.rotation);
      nueva.scale.copy(j.planta.scale);
      j.g.remove(j.planta);
      j.planta.userData.soltar();
      j.planta = nueva;
      j.g.add(nueva);
    },
    jardin(ver, filtro = null) {
      verJardin = ver ? 1 : 0;
      vista.filtro = filtro;
      vista.deslizMeta = acotar(vista.deslizMeta, 0, Math.max(0, lista().length - 1));
      acomodar();
      if (!ver) apuntar(null);
    },
    origen(id) {
      const j = jardin.find((x) => x.f.id === id);
      if (!j?.g.visible) return null;
      return j.g.position.clone();
    },
    enPantalla,
    extras(estado, ver) {
      const p = cosas.partes;
      const lado = Math.min(vista.ancho - .55, 1.9);
      const y = vista.cy - vista.medio + .75;
      const sitios = { florero: [-lado, y, .9], tarjeta: [lado, y, 1.1], chocolates: [-lado * .62, y, 1.6], caja: [lado * .78, y, .2] };
      for (const [k, m] of Object.entries(p)) {
        const si = ver && estado.extras[k];
        if (si && !m.visible) gsap.fromTo(m.position, { y: y - 2 }, { y, duration: .6, ease: 'flor' });
        m.visible = !!si;
        m.position.set(sitios[k][0], sitios[k][1], sitios[k][2]);
      }
    },
  };
}
