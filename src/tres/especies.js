// Las 18 flores, 4 acompañantes, 4 follajes y el cosmos de Lola.
// La cara de cada flor mira hacia +Y; las ramas crecen hacia +Y.
import * as THREE from 'three';
import { Planta, materialPapel, ESFERA, BOLITA, CILINDRO } from './petalos.js';
import { TINTES } from '../datos.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const DORADO = 2.399963;

const mezclar = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const clara = (c, t = .35) => mezclar(c, '#ffffff', t);
const oscura = (c, t = .3) => mezclar(c, '#2a0a14', t);
const VERDE = '#2F6B4A';
const VERDE_T = '#0F3D2E';
const POLEN = '#FBE5A0';

function domo(p, radio, alto, color, y = 0, abre = 0) {
  p.solido(ESFERA, color, { pos: V(0, y, 0), escala: V(radio, alto, radio), abre });
}
// puntos en espiral sobre un domo
function semillas(p, n, radio, r, color, y = 0, curva = 0) {
  for (let i = 0; i < n; i++) {
    const k = Math.sqrt((i + .5) / n);
    const a = i * DORADO;
    p.solido(BOLITA, color, { pos: V(Math.cos(a) * radio * k, y + curva * (1 - k * k), Math.sin(a) * radio * k), escala: V(r, r, r) });
  }
}
function anillo(p, n, radio, r, color, y, tallo) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const pos = V(Math.cos(a) * radio, y, Math.sin(a) * radio);
    if (tallo) p.rama(V(Math.cos(a) * radio * .35, y * .4, Math.sin(a) * radio * .35), pos, .007, tallo, .6);
    p.solido(BOLITA, color, { pos, escala: V(r, r, r), abre: .65 });
  }
}

const RECETAS = {
  margarita(p, c) {
    const c2 = c === TINTES.blanco ? '#FFFCF4' : clara(c, .12);
    p.corona(14, { largo: .74, ancho: .2, forma: 'lengua', color: c2, radio: .12, abierto: .08, curvaA: .16, curvaC: .35, cerrado: 1.42, copa: .35 });
    p.corona(13, { largo: .68, ancho: .19, forma: 'lengua', color: c, radio: .11, alto: -.035, abierto: -.02, curvaA: .14, cerrado: 1.3, copa: .3, inicio: .12 }, .23);
    domo(p, .19, .11, '#F2C53C');
    semillas(p, 26, .17, .028, '#E5A824', .075, .04);
  },
  clavel(p, c) {
    [[9, .6, .5, .22], [9, .52, .46, .45], [8, .42, .4, .75], [7, .32, .32, 1.05], [5, .22, .26, 1.32]].forEach(([n, largo, ancho, abierto], i) => {
      p.corona(n, { largo, ancho, forma: 'abanico', color: i % 2 ? clara(c, .08) : c, abierto, curvaA: -.15, curvaC: .5, cerrado: 1.5, copa: .2, onda: .085, ondas: 3.5, nu: 10, radio: .05, alto: i * .03, inicio: i * .09 }, i * .7);
    });
    domo(p, .1, .12, oscura(c, .1), .02);
  },
  crisantemo(p, c) {
    for (let i = 0; i < 6; i++) {
      p.corona(18 - i * 2, { largo: .7 - i * .085, ancho: .12, forma: 'punta', color: i % 2 ? clara(c, .18) : c, radio: .04, alto: i * .045, abierto: .05 + i * .23, curvaA: .42 + i * .09, curvaC: .5, cerrado: 1.5 - i * .02, copa: .7, inicio: i * .08, nu: 3 }, i * 1.1);
    }
    domo(p, .07, .07, mezclar(c, '#6E8B3D', .5), .26);
  },
  gerbera(p, c) {
    p.corona(24, { largo: .76, ancho: .125, forma: 'lengua', color: c, radio: .16, abierto: .1, curvaA: .12, copa: .3, cerrado: 1.45, nu: 4 });
    p.corona(20, { largo: .62, ancho: .11, forma: 'lengua', color: clara(c, .1), radio: .15, alto: .03, abierto: .22, curvaA: .18, copa: .3, inicio: .15, nu: 4 }, .16);
    p.corona(28, { largo: .17, ancho: .05, forma: 'punta', color: '#F8E3BC', radio: .12, alto: .06, abierto: .5, curvaA: .2, inicio: .3, nu: 2, nv: 3 });
    domo(p, .14, .08, '#4A2217', .03);
    semillas(p, 20, .11, .02, '#2E140D', .1, .02);
  },
  girasol(p, c) {
    p.corona(20, { largo: .66, ancho: .2, forma: 'punta', color: c, radio: .27, abierto: .1, curvaA: .26, curvaC: .7, cerrado: 1.75, copa: .45 });
    p.corona(18, { largo: .6, ancho: .2, forma: 'punta', color: '#E3A621', radio: .25, alto: -.04, abierto: -.02, curvaA: .2, cerrado: 1.6, copa: .4, inicio: .14 }, .17);
    domo(p, .33, .11, '#4B2A16');
    semillas(p, 80, .3, .031, '#6A3C1D', .07, .065);
  },
  alstroemeria(p, c) {
    const flores = [V(0, .1, -.34), V(.33, 0, .2), V(-.33, -.02, .2)];
    flores.forEach((centro, f) => {
      const eje = V(centro.x * .7, 1, centro.z * .7).normalize();
      for (let i = 0; i < 6; i++) {
        const interior = i % 2 === 1;
        const az = (i / 6) * TAU + f;
        p.petalo({ base: centro, eje, az, largo: (interior ? .39 : .42) * (1 + p.j(.05)), ancho: interior ? .2 : .29, forma: interior ? 'punta' : 'abanico', color: interior ? mezclar(POLEN, c, .18) : c, abierto: .42 + p.j(.1), curvaA: -.25, curvaC: .7, cerrado: 1.48, copa: .4, inicio: f * .12 + (interior ? .08 : 0) });
        if (interior) {
          const t = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), az);
          for (let k = 0; k < 3; k++) {
            const q = centro.clone().addScaledVector(t, .1 + k * .045).addScaledVector(eje, .08 + k * .03);
            p.solido(BOLITA, '#7C1338', { pos: q, escala: V(.014, .01, .014), abre: .5 });
          }
        }
      }
      p.solido(BOLITA, '#5E8C3A', { pos: centro.clone().addScaledVector(eje, .03), escala: V(.035, .035, .035) });
      p.rama(V(0, -.35, 0), centro, .018, VERDE);
    });
  },
  rosa(p, c) {
    [[5, .62, .72, .14, -.55], [5, .55, .66, .5, -.35], [5, .46, .54, .86, -.05], [4, .37, .44, 1.14, .35], [3, .28, .36, 1.35, .7]].forEach(([n, largo, ancho, abierto, curvaA], i) => {
      p.corona(n, { largo, ancho, forma: 'abanico', color: i % 2 ? oscura(c, .1) : c, abierto, curvaA, curvaC: 1.25 + i * .1, cerrado: 1.42 + i * .03, copa: .42, radio: .09 - i * .012, alto: i * .025, inicio: i * .11, nu: 8 }, i * DORADO * .5);
    });
    for (let i = 0; i < 3; i++) p.petalo({ az: i * 2.1, largo: .24, ancho: .24, color: oscura(c, .2), abierto: 1.45, curvaA: 1.2, curvaC: 1.6, copa: .5, inicio: .5, giro: .2 });
    p.corona(5, { largo: .42, ancho: .13, forma: 'punta', color: VERDE_T, alto: -.05, abierto: -.3, curvaA: -.4, cerrado: 1.2, copa: .2 }, .4);
  },
  tulipan(p, c) {
    const base = { largo: .86, ancho: .56, forma: 'punta', abierto: 1.2, curvaA: .28, curvaC: .75, cerrado: 1.32, copa: .52, radio: .07, nu: 8, nv: 10 };
    p.corona(3, { ...base, color: c });
    p.corona(3, { ...base, color: clara(c, .14), largo: .8, ancho: .5, radio: .04, abierto: 1.34, inicio: .2 }, TAU / 6);
    for (let i = 0; i < 6; i++) p.solido(CILINDRO, '#E9B93A', { pos: V(Math.cos(i) * .05, .2, Math.sin(i) * .05), escala: V(.01, .3, .01) });
  },
  lisianthus(p, c) {
    const centro = c === TINTES.blanco ? '#E4EBC8' : clara(c, .45);
    [[5, .64, .66, .28, -.2], [5, .56, .56, .66, -.05], [5, .45, .46, 1.0, .3], [4, .32, .34, 1.28, .6]].forEach(([n, largo, ancho, abierto, curvaA], i) => {
      p.corona(n, { largo, ancho, forma: 'abanico', color: i === 2 ? centro : c, abierto, curvaA, curvaC: 1.15, cerrado: 1.46, copa: .34, onda: .04, ondas: 2, nu: 10, radio: .06, alto: i * .03, inicio: i * .12 }, i * .63);
    });
    domo(p, .075, .09, '#8FA83C', .05);
  },
  lirio(p, c) {
    for (let i = 0; i < 6; i++) {
      const ext = i % 2 === 0;
      p.petalo({ az: (i / 6) * TAU + p.j(.06), largo: ext ? .92 : .86, ancho: ext ? .28 : .42, forma: 'punta', color: ext ? c : clara(c, .2), radio: .05, alto: ext ? 0 : .02, abierto: .62 + p.j(.06), curvaA: -.85, curvaC: .25, cerrado: 1.5, copa: .34, inicio: ext ? 0 : .2, nv: 10 });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + .5;
      const fin = V(Math.cos(a) * .3, .48, Math.sin(a) * .3);
      p.rama(V(0, .05, 0), fin, .011, '#C9D58A', .75);
      p.solido(ESFERA, '#D9601F', { pos: fin, escala: V(.055, .024, .026), rot: new THREE.Euler(0, -a + 1.2, .3), abre: .75 });
    }
    p.rama(V(0, 0, 0), V(0, .56, 0), .016, '#B9CF86');
    domo(p, .07, .07, '#B9CF86');
  },
  dalia(p, c) {
    for (let i = 0; i < 6; i++) {
      const n = [16, 14, 12, 11, 9, 6][i];
      p.corona(n, { largo: .76 - i * .105, ancho: .21 - i * .016, forma: 'punta', color: i % 2 ? clara(c, .1) : c, radio: .03, alto: i * .04, abierto: .03 + i * .25, curvaA: .08 + i * .05, curvaC: .35, cerrado: 1.45, copa: .75, inicio: i * .085, nu: 4 }, i * .55);
    }
    domo(p, .07, .08, oscura(c, .25), .18);
  },
  amapola(p, c) {
    const osc = c === TINTES.betabel;
    p.corona(4, { largo: .82, ancho: 1.02, forma: 'abanico', color: c, radio: .06, abierto: .36, curvaA: .2, curvaC: .62, cerrado: 1.28, copa: .2, onda: .03, ondas: 2, nu: 12, nv: 10 });
    p.corona(4, { largo: .66, ancho: .84, forma: 'abanico', color: oscura(c, osc ? .06 : .04), radio: .06, alto: .04, abierto: .66, curvaA: .12, curvaC: .66, cerrado: 1.42, copa: .22, onda: .035, ondas: 2, nu: 12, inicio: .24 }, TAU / 8);
    const centro = osc ? POLEN : '#1F6B4D';
    const punto = osc || c === TINTES.blanco ? '#FBE5A0' : '#F7DE9A';
    domo(p, .165, .15, c === TINTES.blanco ? '#E8C24A' : centro, .07);
    anillo(p, 20, .27, .035, c === TINTES.blanco ? '#7C1338' : punto, .3, centro);
  },
  ranunculo(p, c) {
    for (let i = 0; i < 7; i++) {
      const n = [9, 9, 8, 8, 7, 6, 5][i];
      p.corona(n, { largo: .56 - i * .058, ancho: .5 - i * .042, forma: 'abanico', color: i % 2 ? clara(c, .16) : c, radio: .09 - i * .006, alto: i * .028, abierto: .24 + i * .18, curvaA: .2 + i * .07, curvaC: 1.5, cerrado: 1.5, copa: .4, inicio: i * .08, nu: 6, nv: 6 }, i * .9);
    }
    domo(p, .075, .07, '#AFC766', .16);
  },
  anemona(p, c) {
    p.corona(5, { largo: .72, ancho: .74, forma: 'redondo', color: c, radio: .07, abierto: .26, curvaA: .24, curvaC: .9, cerrado: 1.4, copa: .24, nu: 10 });
    p.corona(5, { largo: .62, ancho: .62, forma: 'redondo', color: clara(c, .06), radio: .07, alto: .035, abierto: .46, curvaA: .2, curvaC: 1, cerrado: 1.5, copa: .26, inicio: .2, nu: 10 }, TAU / 10);
    const negro = '#211B3A';
    domo(p, .16, .12, negro, .05);
    anillo(p, 24, .255, .026, negro, .14, negro);
    anillo(p, 16, .2, .018, negro, .17);
  },
  hortensia(p, c) {
    const n = 74;
    const R = .6;
    for (let i = 0; i < n; i++) {
      const y = 1 - (i + .5) / n * 1.72;
      const r = Math.sqrt(1 - y * y);
      const a = i * DORADO;
      const eje = V(Math.cos(a) * r, y, Math.sin(a) * r);
      const base = eje.clone().multiplyScalar(R * (1 + p.j(.04))).add(V(0, .12, 0));
      const col = i % 3 === 0 ? clara(c, .18) : i % 3 === 1 ? c : oscura(c, .05);
      for (let k = 0; k < 4; k++) {
        p.petalo({ base, eje, az: k * TAU / 4 + i, largo: .155, ancho: .16, forma: 'abanico', color: col, abierto: .16 + p.j(.1), curvaA: .15, cerrado: .62, copa: .3, inicio: (i / n) * .45, nu: 3, nv: 3 });
      }
      p.solido(BOLITA, POLEN, { pos: base.clone().addScaledVector(eje, .02), escala: V(.018, .018, .018) });
    }
    p.solido(ESFERA, oscura(c, .12), { pos: V(0, .12, 0), escala: V(.6, .6, .6) });
  },
  peonia(p, c) {
    [[7, .82, .8, .14, -.25], [7, .72, .7, .42, -.1], [8, .6, .52, .7, .12], [9, .5, .38, .94, .3], [8, .4, .3, 1.14, .5], [6, .3, .26, 1.32, .75]].forEach(([n, largo, ancho, abierto, curvaA], i) => {
      p.corona(n, { largo, ancho, forma: 'abanico', color: i % 2 ? clara(c, .14) : c, abierto, curvaA, curvaC: 1.2, cerrado: 1.44 + i * .02, copa: .36, onda: i > 1 ? .07 : .035, ondas: 2.5, nu: 10, radio: .1 - i * .012, alto: i * .03, inicio: i * .09 }, i * DORADO);
    });
    domo(p, .09, .09, '#E9B93A', .1);
  },
  orquidea(p, c) {
    const claro = clara(c, .12);
    const labio = c === TINTES.morado ? '#3E1A5C' : '#A31D55';
    const comun = { cerrado: 1.45, curvaC: .8, copa: .22, nu: 10 };
    [Math.PI * 1.5, Math.PI * .83, Math.PI * .17].forEach((az) => p.petalo({ ...comun, az, largo: .66, ancho: .42, forma: 'punta', color: claro, abierto: .08, curvaA: .12, alto: -.04 }));
    [Math.PI * 1.1, Math.PI * 1.9].forEach((az) => p.petalo({ ...comun, az, largo: .66, ancho: .76, forma: 'abanico', color: c, abierto: .16, curvaA: .14, inicio: .16 }));
    p.petalo({ ...comun, az: Math.PI / 2, largo: .36, ancho: .26, forma: 'redondo', color: labio, abierto: .62, curvaA: .8, copa: .65, alto: .03, inicio: .38 });
    [Math.PI * .3, Math.PI * .7].forEach((az) => p.petalo({ ...comun, az, largo: .2, ancho: .11, forma: 'redondo', color: labio, abierto: .9, curvaA: .5, alto: .05, inicio: .45 }));
    domo(p, .055, .09, '#F0C440', .11);
  },
  protea(p, c) {
    for (let i = 0; i < 4; i++) {
      const n = [16, 15, 13, 11][i];
      p.corona(n, { largo: .82 - i * .12, ancho: .22, forma: 'punta', color: i % 2 ? clara(c, .34) : c, radio: .14 - i * .012, alto: i * .05, abierto: .2 + i * .34, curvaA: .24 + i * .07, curvaC: .4, cerrado: 1.52, copa: .6, inicio: i * .13, nu: 4 }, i * .45);
    }
    const crema = '#F5ECD6';
    domo(p, .22, .24, crema, .1, .25);
    for (let i = 0; i < 46; i++) {
      const k = Math.sqrt((i + .5) / 46);
      const a = i * DORADO;
      p.solido(BOLITA, '#FFFAEE', { pos: V(Math.cos(a) * .2 * k, .1 + .24 * Math.sqrt(1 - k * k * .9), Math.sin(a) * .2 * k), escala: V(.028, .04, .028), abre: .25 });
    }
  },
  cosmos(p, c) {
    p.corona(8, { largo: .76, ancho: .56, forma: 'abanico', color: c, radio: .1, abierto: .12, curvaA: .2, curvaC: .7, cerrado: 1.45, copa: .2, onda: .045, ondas: 1.5, nu: 10 });
    p.corona(8, { largo: .36, ancho: .27, forma: 'abanico', color: '#BDE5D5', radio: .08, alto: .045, abierto: .28, curvaA: .2, inicio: .25, onda: .03, ondas: 1.5 }, TAU / 16);
    domo(p, .11, .09, '#7C1338', .05);
  },

  // ---------- acompañantes ----------
  nube(p) {
    const base = V(0, -.9, 0);
    p.rama(base, V(0, -.3, 0), .016, '#6FA083');
    for (let i = 0; i < 9; i++) {
      const a = i * DORADO;
      const r = .14 + (i / 9) * .42;
      const nudo = V(Math.cos(a) * r, .55 - (i / 9) * .55 + p.j(.1), Math.sin(a) * r * .7);
      p.rama(V(0, -.3, 0), nudo, .009, '#6FA083', .7);
      for (let k = 0; k < 6; k++) {
        const q = nudo.clone().add(V(p.j(.14), p.j(.11), p.j(.12)));
        p.rama(nudo, q, .004, '#6FA083', .7);
        const s = .062 + p.j(.012);
        p.solido(BOLITA, k % 2 ? '#FFFDF6' : '#F1ECDF', { pos: q, escala: V(s, s, s), abre: .7 });
      }
    }
  },
  craspedia(p) {
    const base = V(0, -.95, 0);
    [V(-.3, .25, .04), V(.04, .6, -.04), V(.34, .28, .05)].forEach((q) => {
      p.rama(base, q, .017, '#7E9C3F', .55);
      p.solido(ESFERA, '#EDB92C', { pos: q, escala: V(.17, .17, .17), abre: .55 });
      for (let i = 0; i < 44; i++) {
        const y = 1 - (i + .5) / 44 * 2;
        const r = Math.sqrt(1 - y * y);
        const a = i * DORADO;
        p.solido(BOLITA, '#F7CF45', { pos: q.clone().add(V(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(.17)), escala: V(.036, .036, .036), abre: .55 });
      }
    });
  },
  lavanda(p) {
    const base = V(0, -.95, 0);
    [[-.34, .5], [-.1, .82], [.13, .66], [.34, .42]].forEach(([x, y], i) => {
      const fin = V(x, y, p.j(.08));
      const ini = base.clone().lerp(fin, .62);
      p.rama(base, fin, .012, '#6E9368', .7);
      for (let k = 0; k < 26; k++) {
        const t = k / 25;
        const q = ini.clone().lerp(fin, t);
        const a = k * DORADO + i;
        const s = .058 * (1 - t * .45);
        p.solido(ESFERA, k % 3 ? '#8E6CC4' : '#A889D6', { pos: q.add(V(Math.cos(a) * s * .8, 0, Math.sin(a) * s * .8)), escala: V(s * .8, s * 1.15, s * .8), abre: .7 });
      }
    });
  },
  statice(p) {
    const base = V(0, -.95, 0);
    p.rama(base, V(0, -.35, 0), .02, '#3F7A52');
    for (let i = 0; i < 9; i++) {
      const a = i * DORADO;
      const r = .1 + (i / 9) * .44;
      const q = V(Math.cos(a) * r, .48 - (i / 9) * .34, Math.sin(a) * r * .6);
      p.rama(V(0, -.35, 0), q, .011, '#3F7A52', .7);
      for (let k = 0; k < 6; k++) {
        const f = q.clone().add(V(p.j(.12), p.j(.06), p.j(.1)));
        for (let h = 0; h < 4; h++) p.petalo({ base: f, az: h * TAU / 4 + k, largo: .11, ancho: .12, forma: 'abanico', color: k % 2 ? '#8259BE' : '#9C78D0', cerrado: 1.4, abierto: .5, inicio: (i / 9) * .4, nu: 2, nv: 2 });
      }
    }
  },

  // ---------- follaje ----------
  eucalipto(p) {
    ramaConHojas(p, { pares: 9, largo: .27, ancho: .29, forma: 'disco', color: '#8FB5A0', color2: '#7FA892', tallo: '#8A6E55', abre: 1.35, mengua: .45 });
  },
  ruscus(p) {
    ramaConHojas(p, { pares: 8, largo: .36, ancho: .21, forma: 'punta', color: '#14503A', color2: '#0F3D2E', tallo: VERDE_T, abre: 1.0, mengua: .3 });
  },
  helecho(p) {
    ramaConHojas(p, { pares: 17, largo: .42, ancho: .082, forma: 'hoja', color: '#2F7A55', color2: '#27694A', tallo: '#2F6B4A', abre: 1.38, mengua: .72 });
  },
  olivo(p) {
    ramaConHojas(p, { pares: 10, largo: .36, ancho: .095, forma: 'hoja', color: '#8FA878', color2: '#6F8A5C', tallo: '#7A634A', abre: .85, mengua: .3 });
    [[.09, .05], [-.1, .3], [.08, .52]].forEach(([x, y]) => p.solido(ESFERA, '#3D4A2A', { pos: V(x, y, .04), escala: V(.052, .072, .052) }));
  },
};

// Las hojas se despliegan desde el tallo: cerradas miran al frente, abiertas quedan en el plano.
function ramaConHojas(p, { pares, largo, ancho, forma, color, color2, tallo, abre, mengua }) {
  p.rama(V(0, -1, 0), V(0, .82, 0), .018, tallo);
  const hoja = { eje: V(0, 0, 1), forma, cerrado: 1.38, curvaC: .5, copa: .3, nu: 4, nv: 6 };
  for (let i = 0; i < pares; i++) {
    const t = i / (pares - 1);
    const y = -.62 + t * 1.38;
    const k = 1 - Math.max(0, t - .35) * mengua - Math.max(0, .15 - t) * 1.2;
    for (const s of [-1, 1]) {
      p.petalo({
        ...hoja, base: V(0, y + (s > 0 ? .02 : -.02), 0), az: Math.PI / 2 - s * (abre + p.j(.08)),
        largo: largo * k * (1 + p.j(.08)), ancho: ancho * k, color: (i + (s > 0 ? 1 : 0)) % 3 ? color : color2,
        abierto: .08 + p.j(.08), curvaA: .16 + p.j(.1), inicio: t * .45,
      });
    }
  }
  p.petalo({ ...hoja, base: V(0, .8, 0), az: Math.PI / 2, largo: largo * .55, ancho: ancho * .6, color, abierto: .06, curvaA: .1, inicio: .5 });
}

const cache = new Map();
export function geometriaDe(id, color) {
  const tinte = TINTES[color] || color || '';
  const clave = id + tinte;
  if (!cache.has(clave)) {
    const p = new Planta([...id].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7));
    RECETAS[id](p, tinte);
    cache.set(clave, p.geometria());
  }
  return cache.get(clave);
}

// Una planta lista para la escena. `userData.abrir(0..1)` controla la apertura.
export function crearPlanta(id, color, apertura = 1) {
  const { mat, sombra, uniforms } = materialPapel(apertura);
  const m = new THREE.Mesh(geometriaDe(id, color), mat);
  m.customDepthMaterial = sombra;
  m.castShadow = true;
  m.receiveShadow = false;
  m.userData = { id, color, abrir: (v) => { uniforms.uApertura.value = v; }, get apertura() { return uniforms.uApertura.value; }, soltar: () => { mat.dispose(); sombra.dispose(); } };
  return m;
}

// Muchas flores iguales en una sola llamada de dibujo, cada una con su apertura.
export function crearCantero(id, color, n) {
  const { mat, sombra } = materialPapel(1);
  const geo = geometriaDe(id, color).clone();
  const abre = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
  abre.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aAbre', abre);
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.customDepthMaterial = sombra;
  m.castShadow = true;
  m.frustumCulled = false;
  return { malla: m, abre };
}

export const RADIO = {
  margarita: .85, clavel: .65, crisantemo: .72, gerbera: .9, girasol: .9, alstroemeria: .75, rosa: .68, tulipan: .5,
  lisianthus: .72, lirio: .85, dalia: .8, amapola: .85, ranunculo: .6, anemona: .8, hortensia: .8, peonia: .85, orquidea: .7, protea: .82, cosmos: .85,
};
// Inclinación de la flor hacia quien mira (el resto usa INCLINA).
export const INCLINA = 1.12;
export const inclinacion = (id) => ({ tulipan: .36, protea: .9, orquidea: 1.35 }[id] ?? INCLINA);
export const RAMAS = new Set(['nube', 'craspedia', 'lavanda', 'statice', 'eucalipto', 'ruscus', 'helecho', 'olivo']);
