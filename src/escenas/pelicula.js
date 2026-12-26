// La película: portada (botones al amanecer), Pepa se abre y el vuelo sobre La camada.
import * as THREE from 'three';
import { crearPlanta, crearCantero, RADIO } from '../tres/especies.js';
import { ponerLuz, sueloSombra } from '../tres/luz.js';
import { azar } from '../tres/petalos.js';
import { motor } from '../tres/motor.js';
import { CAMADA, PALETA } from '../datos.js';
import { acotar, tramo, suave } from '../comun.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Momentos del scroll (0 a 1). Los usa también el texto.
export const T = {
  portada: [0, .08],
  pepa: [.1, .36],
  entrar: [.36, .45],
  vuelo: [.45, .93],
  paradas: CAMADA.map((_, i) => .5 + i * .085),
  fin: .93,
};
const SUELO_Z = CAMADA.map((_, i) => -7 - i * 7); // dónde está cada flor con nombre

export function crearPelicula(leer) {
  const escena = new THREE.Scene();
  const fondo = new THREE.Color(PALETA.tallo);
  escena.background = fondo;
  const camara = new THREE.PerspectiveCamera(38, 1, .05, 90);
  const { ambiente, sol } = ponerLuz(escena, { alcance: 8 });
  const dummy = new THREE.Object3D();
  const rnd = azar(23);
  const especies = [['margarita', 'blanco'], ['rosa', 'rosa'], ['amapola', 'naranja'], ['dalia', 'betabel'], ['crisantemo', 'amarillo'], ['cosmos', 'blanco'], ['peonia', 'rosa'], ['amapola', 'betabel'], ['anemona', 'blanco'], ['gerbera', 'naranja']];

  // ---------- portada: un campo de botones ----------
  const portada = new THREE.Group();
  escena.add(portada);
  const tallo = new THREE.CylinderGeometry(.035, .04, 1, 5);
  const matTallo = new THREE.MeshLambertMaterial({ color: '#1F6A4C' });
  const botones = [];
  const POR = 5;
  [['rosa', 'rosa'], ['margarita', 'blanco'], ['crisantemo', 'amarillo'], ['gerbera', 'naranja'], ['amapola', 'betabel']].forEach(([id, color], e) => {
    const c = crearCantero(id, color, POR);
    portada.add(c.malla);
    for (let i = 0; i < POR; i++) botones.push({ c, i, orden: i * 5 + e, id });
  });
  botones.sort((a, b) => a.orden - b.orden);
  const tallos = new THREE.InstancedMesh(tallo, matTallo, botones.length);
  const hojas = crearCantero('ruscus', '', botones.length);
  portada.add(tallos, hojas.malla);

  function sembrar(ancho) {
    botones.forEach((b, k) => {
      const x = ((k + .5) / botones.length - .5) * ancho * 2 + (rnd() - .5) * .3;
      const y = -2.75 + rnd() * 1.4 + (k % 3) * .12;
      const z = -rnd() * 1.6;
      Object.assign(b, { x, y, z });
      const e = .4 / RADIO[b.id];
      dummy.position.set(x, y, z); dummy.rotation.set(.45, rnd() * 6, 0); dummy.scale.setScalar(e);
      dummy.updateMatrix();
      b.c.malla.setMatrixAt(b.i, dummy.matrix);
      b.c.malla.instanceMatrix.needsUpdate = true;
      b.c.abre.setX(b.i, .06 + rnd() * .14);
      b.c.abre.needsUpdate = true;
      const largo = y + 5.5;
      dummy.position.set(x, y - largo / 2, z - .02); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, largo, 1);
      dummy.updateMatrix();
      tallos.setMatrixAt(k, dummy.matrix);
      dummy.position.set(x + (k % 2 ? .2 : -.2), y - 1.1, z); dummy.rotation.set(0, 0, k % 2 ? -.7 : .7); dummy.scale.setScalar(.45);
      dummy.updateMatrix();
      hojas.malla.setMatrixAt(k, dummy.matrix);
      hojas.abre.setX(k, .8);
    });
    tallos.instanceMatrix.needsUpdate = hojas.malla.instanceMatrix.needsUpdate = hojas.abre.needsUpdate = true;
  }

  // ---------- Pepa ----------
  const pepa = new THREE.Group();
  escena.add(pepa);
  const flor = crearPlanta('amapola', 'betabel', 0);
  flor.rotation.x = 1.2;
  flor.scale.setScalar(1.7);
  const vara = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 8, 8), new THREE.MeshLambertMaterial({ color: PALETA.tallo }));
  vara.position.set(0, -4.2, -.5);
  pepa.add(flor, vara);
  for (const s of [-1, 1]) {
    const h = crearPlanta('ruscus', '', 1);
    h.position.set(s * .85, -2.5, -.7);
    h.rotation.z = -s * .75;
    h.scale.setScalar(1.2);
    pepa.add(h);
  }
  const sombraPepa = sueloSombra(30, .16);
  sombraPepa.position.z = -1.6;
  pepa.add(sombraPepa);

  // ---------- La camada ----------
  const camada = new THREE.Group();
  camada.visible = false;
  escena.add(camada);
  const tierra = new THREE.Mesh(new THREE.PlaneGeometry(80, 120), new THREE.MeshLambertMaterial({ color: '#0d3528' }));
  tierra.rotation.x = -Math.PI / 2;
  tierra.position.set(0, -.6, -30);
  tierra.receiveShadow = true;
  camada.add(tierra);

  const nombradas = CAMADA.map((c, i) => {
    const m = crearPlanta(c.flor, c.color, 0);
    const x = i % 2 ? .75 : -.75;
    m.position.set(x, .75, SUELO_Z[i]);
    m.scale.setScalar(1.15 / RADIO[c.flor]);
    m.rotation.x = c.flor === 'tulipan' ? .3 : .5;
    camada.add(m);
    return { m, x, z: SUELO_Z[i] };
  });

  let mar = [];
  function plantarMar() {
    for (const c of mar) { camada.remove(c.malla); c.malla.geometry.dispose(); }
    const porEspecie = [18, 28, 40][motor.calidad];
    const r = azar(99);
    const filas = especies.length * porEspecie;
    const columnas = 9;
    mar = especies.map(([id, color]) => {
      const c = crearCantero(id, color, porEspecie);
      c.puntos = [];
      camada.add(c.malla);
      return c;
    });
    for (let k = 0; k < filas; k++) {
      const c = mar[(k * 7 + Math.floor(k / columnas)) % mar.length];
      const id = especies[mar.indexOf(c)][0];
      if (c.puntos.length >= porEspecie) continue;
      const fila = Math.floor(k / columnas);
      const x = ((k % columnas) - (columnas - 1) / 2) * 1.45 + (r() - .5) * .9;
      const z = 3 - (fila / Math.ceil(filas / columnas)) * 48 + (r() - .5) * .8;
      // deja sitio a las flores con nombre
      const cerca = nombradas.some((n) => Math.hypot(n.x - x, n.z - z) < 1.6);
      const i = c.puntos.length;
      const esc = (cerca ? 0 : .72 + r() * .28) / RADIO[id];
      c.puntos.push({ x, y: -.15 + r() * .35, z, esc, giro: r() * 6.28, ladeo: (r() - .5) * .5, a: -1 });
      c.abre.setX(i, 0);
    }
    for (const c of mar) c.malla.count = c.puntos.length;
    colocarMar(0);
  }
  function colocarMar(apartar) {
    for (const c of mar) {
      c.puntos.forEach((p, i) => {
        const centro = p.z < -36 ? suave(acotar(1 - Math.abs(p.x) / 6)) : 0;
        dummy.position.set(p.x + Math.sign(p.x || 1) * apartar * (3 + centro * 6), p.y, p.z);
        dummy.rotation.set(p.ladeo, p.giro, p.ladeo * .5);
        dummy.scale.setScalar(Math.max(.0001, p.esc));
        dummy.updateMatrix();
        c.malla.setMatrixAt(i, dummy.matrix);
      });
      c.malla.instanceMatrix.needsUpdate = true;
    }
  }
  const boton = crearPlanta('tulipan', 'betabel', 0);
  boton.position.set(0, 1, -42.2);
  boton.scale.setScalar(2);
  boton.rotation.x = .35;
  camada.add(boton);
  plantarMar();

  let movil = false;
  function ajustar(w, h) {
    movil = w < h;
    camara.fov = movil ? 52 : 38;
    const medio = 9 * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    sembrar(medio * (w / h));
  }

  const amanecer = { ini: 0 };
  const noche = new THREE.Color('#08261c');
  const dia = new THREE.Color(PALETA.tallo);
  const rocio = new THREE.Color(PALETA.rocio);
  const polen = new THREE.Color(PALETA.polen);
  const mira = V();
  let apartado = -1;

  // altura de la cámara sobre la camada, con pausas en cada flor con nombre
  function recorrido(p) {
    const claves = [[T.vuelo[0], 3]];
    CAMADA.forEach((_, i) => {
      const z = SUELO_Z[i] + 4.6;
      claves.push([T.paradas[i] - .018, z], [T.paradas[i] + .018, z - .25]);
    });
    claves.push([T.vuelo[1], -37], [1, -38]);
    for (let i = 1; i < claves.length; i++) {
      if (p <= claves[i][0]) {
        const [a, za] = claves[i - 1];
        const [b, zb] = claves[i];
        return za + (zb - za) * suave(tramo(p, a, b));
      }
    }
    return -38;
  }

  function cuadro(t) {
    const p = leer();
    if (!amanecer.ini) amanecer.ini = t;
    const sale = acotar((t - amanecer.ini) / 2.6);
    const enCamada = p >= T.entrar[1] - .012;
    camada.visible = enCamada;
    pepa.visible = !enCamada && p > T.portada[1] * .5;
    portada.visible = !enCamada && p < T.pepa[0] + .06;

    if (!enCamada) {
      // amanece en la portada
      const luz = suave(sale);
      const rosa = suave(tramo(p, T.portada[1], T.pepa[0] + .06));
      fondo.copy(noche).lerp(dia, luz).lerp(rocio, rosa);
      ambiente.intensity = 1 + .75 * luz;
      sol.intensity = .5 + 1.6 * luz;
      sol.position.set(-9 + 3 * luz, 2.5 + 4.5 * luz, 5);
      sol.target.position.set(0, 0, 0);

      portada.position.y = -suave(tramo(p, T.portada[1] - .02, T.pepa[0] + .06)) * 7;
      for (const b of botones) b.c.malla.material.needsUpdate = false;

      // Pepa sube, se abre con el scroll y la cámara entra por su centro
      const sube = suave(tramo(p, T.portada[1] - .03, T.pepa[0] + .03));
      const abre = tramo(p, T.pepa[0], T.pepa[1] - .03);
      flor.userData.abrir(abre);
      pepa.position.y = (1 - sube) * -5.5 + (movil ? -.35 : 0);
      pepa.position.x = movil ? 0 : (1 - tramo(p, T.pepa[1] - .05, T.entrar[0] + .03)) * 1.25;
      const entra = suave(tramo(p, T.entrar[0], T.entrar[1]));
      const d = movil ? 9.4 : 9;
      const cerca = d + (.42 - d) * Math.pow(entra, .8);
      camara.position.set(pepa.position.x * entra, (pepa.position.y + .12) * entra, cerca);
      mira.set(pepa.position.x * entra, (pepa.position.y + .05) * entra, 0);
      camara.lookAt(mira);
      fondo.lerp(polen, suave(tramo(p, T.entrar[0] + .04, T.entrar[1])));
    } else {
      fondo.copy(dia);
      ambiente.intensity = 1.75;
      sol.intensity = 2.1;
      const z = recorrido(p);
      const entra = suave(tramo(p, T.entrar[1] - .012, T.vuelo[0] + .03));
      camara.position.set(Math.sin(z * .22) * .25, 3.6 + (1 - entra) * 5 + (movil ? 1 : 0), z + (movil ? 1.2 : .4));
      mira.set(0, .35, z - 4.4);
      camara.lookAt(mira);
      sol.position.set(-6, 7, z + 2);
      sol.target.position.set(0, 0, z - 4);

      // cada flor se abre al paso de la cámara
      for (const c of mar) {
        let cambia = false;
        c.puntos.forEach((q, i) => {
          const a = acotar((q.z - (z - 9)) / 5);
          if (Math.abs(a - q.a) > .004) { q.a = a; c.abre.setX(i, a); cambia = true; }
        });
        if (cambia) c.abre.needsUpdate = true;
      }
      nombradas.forEach((n) => {
        n.m.userData.abrir(acotar((n.z - (z - 10)) / 5.2));
      });
      const fin = suave(tramo(p, T.fin - .02, .99));
      if (Math.abs(fin - apartado) > .001) { apartado = fin; colocarMar(fin); }
      boton.position.y = -1.2 + fin * 1.6;
      boton.visible = p > T.fin - .08;
    }
  }

  return { escena, camara, cuadro, ajustar, calidad: () => { apartado = -1; plantarMar(); } };
}
