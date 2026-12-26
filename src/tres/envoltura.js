// Hoja de papel que se envuelve alrededor del ramo (se enrolla sobre un cono sin estirarse)
// y listón que la rodea y se anuda.
import * as THREE from 'three';
import { PALETA } from '../datos.js';
import { texturaPapel, azar } from './petalos.js';
import { u, suave, tramo } from '../comun.js';

export const ALFA = .345; // medio ángulo del cono
const SENO = Math.sin(ALFA);
const COSENO = Math.cos(ALFA);
const CARAS = 9; // pliegues visibles
const NU = 90;
const NV = 36;

const faceta = (t) => {
  const paso = Math.PI * 2 / CARAS;
  const m = ((t % paso) + paso) % paso;
  return 1 + (Math.cos(paso / 2) / Math.cos(m - paso / 2) - 1) * .8;
};

// ---------- texturas ----------
const TILE = 1.25; // unidades de la hoja por mosaico
const cacheTex = new Map();
function lienzo(pintar, repetir = true) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  pintar(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function fibras(x, color, n, largo) {
  const r = azar(11);
  x.strokeStyle = color;
  x.lineWidth = 1.4;
  for (let i = 0; i < n; i++) {
    const px = r() * 512, py = r() * 512, a = r() * 6.28;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * largo, py + Math.sin(a) * largo); x.stroke();
  }
}
export function texturaDe(papel) {
  const { id, color, patron } = papel;
  const clave = id === 'estampado' ? 'e-' + patron : id === 'liso' || id === 'coreano' ? id + color : id;
  if (cacheTex.has(clave)) return cacheTex.get(clave);
  const llena = (c) => (x) => { x.fillStyle = c; x.fillRect(0, 0, 512, 512); };
  let t;
  if (id === 'kraft') t = lienzo((x) => { llena('#CE9E6A')(x); fibras(x, 'rgba(110,70,35,.3)', 700, 9); fibras(x, 'rgba(255,235,200,.35)', 300, 7); });
  else if (id === 'seda') t = lienzo((x) => { llena('#FFFCF5')(x); fibras(x, 'rgba(160,140,120,.14)', 260, 40); });
  else if (id === 'liso') t = lienzo((x) => { llena(PALETA[color])(x); fibras(x, 'rgba(255,255,255,.12)', 500, 6); });
  else if (id === 'coreano') t = lienzo(llena(PALETA[color]));
  else {
    const nombre = id === 'panoleta' ? 'colcha' : patron;
    const fondo = { rayas: PALETA.talco, vivero: PALETA.rocio, colcha: PALETA.betabel, confeti: PALETA.tallo }[nombre];
    t = lienzo(llena(fondo));
    const img = new Image();
    img.onload = () => {
      const x = t.image.getContext('2d');
      x.drawImage(img, 0, 0, 512, 512);
      t.needsUpdate = true;
    };
    img.src = u(`marca/patron-${nombre}.svg`);
  }
  cacheTex.set(clave, t);
  return t;
}

export class Envoltura extends THREE.Group {
  constructor() {
    super();
    const n = (NU + 1) * (NV + 1);
    this.plano = new Float32Array(n * 2);
    const uv = new Float32Array(n * 2);
    for (let j = 0; j <= NV; j++) {
      for (let i = 0; i <= NU; i++) {
        const k = j * (NU + 1) + i;
        // abanico de papel: ángulo y distancia desde la punta del cono
        const a = (i / NU) * 2 - 1;
        const v = j / NV;
        const arriba = 2.5 - .3 * a * a + .06 * Math.sin(a * 11) + .08 * Math.cos(a * 4);
        const rho = .06 + v * (arriba - .06);
        const x = rho * Math.sin(a * 1.14);
        const y = rho * Math.cos(a * 1.14);
        this.plano.set([x, y], k * 2);
        uv.set([x / TILE, y / TILE], k * 2);
      }
    }
    const idx = [];
    for (let j = 0; j < NV; j++) {
      for (let i = 0; i < NU; i++) {
        const a = j * (NU + 1) + i;
        idx.push(a, a + 1, a + NU + 1, a + 1, a + NU + 2, a + NU + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    this.pos.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.pos);
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    this.fuera = new THREE.MeshLambertMaterial({ side: THREE.BackSide, flatShading: true, map: texturaDe({ id: 'kraft' }) });
    this.dentro = new THREE.MeshLambertMaterial({ side: THREE.FrontSide, flatShading: true, map: texturaPapel(), color: '#fff8ee' });
    for (const m of [this.fuera, this.dentro]) {
      const malla = new THREE.Mesh(geo, m);
      malla.castShadow = true;
      malla.frustumCulled = false;
      this.add(malla);
    }
    this.geo = geo;
    this.estado = { doblez: 0, izq: 0, der: 0 };
    this.formar(this.estado);
  }

  vestir(papel) {
    this.fuera.map = texturaDe(papel);
    this.fuera.needsUpdate = true;
    this.dentro.color.set(papel.id === 'seda' ? '#ffffff' : '#fff3e4');
  }

  // doblez: pliega la punta de abajo · izq/der: cuánto se ha envuelto cada lado (0..1)
  formar({ doblez, izq, der }) {
    Object.assign(this.estado, { doblez, izq, der });
    const beta = doblez * Math.PI * .97;
    const h = .36;
    const maxI = izq * 1.15;
    const maxD = der * 1.15;
    const p = this.pos.array;
    for (let k = 0; k < this.plano.length / 2; k++) {
      let x = this.plano[k * 2];
      let y = this.plano[k * 2 + 1];
      let w = 0;
      if (y < h) {
        const d = h - y;
        const radio = .035;
        const arco = radio * beta;
        if (d <= arco) { const a = d / radio; y = h - Math.sin(a) * radio; w = (1 - Math.cos(a)) * radio; }
        else { y = h - Math.sin(beta) * radio - (d - arco) * Math.cos(beta); w = (1 - Math.cos(beta)) * radio + (d - arco) * Math.sin(beta); }
      }
      const rho = Math.hypot(x, y) || 1e-4;
      const fi = Math.atan2(x, y);
      const tope = fi < 0 ? maxI : maxD;
      const enrollado = Math.sign(fi) * Math.min(Math.abs(fi), tope);
      const t = enrollado / SENO;
      const delta = fi - enrollado;
      // el lado derecho queda encima del izquierdo
      const capa = fi > 0 ? 1 + tramo(t, 2.2, 3.4) * .055 : 1;
      const r = SENO * faceta(t) * capa;
      const st = Math.sin(t), ct = Math.cos(t);
      const gx = r * st, gy = COSENO, gz = -r * ct;
      const cd = Math.cos(delta), sd = Math.sin(delta);
      const nx = -st * COSENO, ny = SENO, nz = ct * COSENO;
      p[k * 3] = rho * (cd * gx + sd * ct) + nx * w;
      p[k * 3 + 1] = rho * cd * gy + ny * w;
      p[k * 3 + 2] = rho * (cd * gz + sd * st) + nz * w;
    }
    this.pos.needsUpdate = true;
  }
}

// ---------- listón ----------
function tira(curva, ancho, arribaDe, pasos = 90) {
  const pos = [];
  const idx = [];
  for (let i = 0; i <= pasos; i++) {
    const t = i / pasos;
    const p = curva.getPoint(t);
    const arriba = arribaDe(t, curva.getTangent(t)).normalize().multiplyScalar(ancho / 2);
    pos.push(p.x + arriba.x, p.y + arriba.y, p.z + arriba.z, p.x - arriba.x, p.y - arriba.y, p.z - arriba.z);
    if (i < pasos) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.userData.total = idx.length;
  return g;
}

export class Liston extends THREE.Group {
  constructor(rho = 1.08) {
    super();
    this.rho = rho;
    this.partes = [];
    this.material = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, color: PALETA.betabel });
    this.tipo = '';
    this.avance = 0;
  }

  vestir({ id, color }) {
    const clave = id + color;
    if (clave === this.tipo) return;
    this.tipo = clave;
    this.material.dispose();
    const c = new THREE.Color(PALETA[color]);
    this.material = id === 'satin'
      ? new THREE.MeshPhongMaterial({ color: c, side: THREE.DoubleSide, specular: '#ffffff', shininess: 55 })
      : new THREE.MeshLambertMaterial({ color: id === 'terciopelo' ? c.multiplyScalar(.78) : c, side: THREE.DoubleSide, map: id === 'algodon' ? texturaPapel() : null });
    this.armar({ algodon: .12, satin: .15, terciopelo: .23 }[id]);
    this.anudar(this.avance);
  }

  armar(ancho) {
    for (const p of this.partes) { this.remove(p); p.geometry.dispose(); }
    this.partes = [];
    const y = this.rho * COSENO;
    const r = this.rho * SENO;
    const V = (x, yy, z) => new THREE.Vector3(x, yy, z);
    const vuelta = [];
    for (let i = 0; i <= 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const rr = r * faceta(t) * 1.085 + .015;
      vuelta.push(V(Math.sin(t) * rr, y + Math.sin(t * 2) * .012, -Math.cos(t) * rr));
    }
    const z = r * 1.085 * faceta(Math.PI) + .07;
    const k = V(0, y, z);
    const lazo = (s) => new THREE.CatmullRomCurve3([
      k, V(s * .24, y + .2, z + .09), V(s * .6, y + .25, z + .05), V(s * .68, y + .03, z + .03), V(s * .4, y - .1, z + .07), k.clone().add(V(s * .03, -.01, .02)),
    ]);
    const cola = (s) => new THREE.CatmullRomCurve3([k, V(s * .14, y - .2, z + .12), V(s * .22, y - .5, z + .04), V(s * .38, y - .82, z + .02)]);
    const delante = (_, tg) => new THREE.Vector3().crossVectors(tg, V(0, 0, 1));
    const curvas = [
      [new THREE.CatmullRomCurve3(vuelta), () => V(0, 1, 0), 0, .55],
      [lazo(-1), delante, .5, .75],
      [lazo(1), delante, .65, .9],
      [cola(-1), delante, .8, 1],
      [cola(1), delante, .84, 1],
    ];
    for (const [curva, arriba, a, b] of curvas) {
      const m = new THREE.Mesh(tira(curva, ancho, arriba), this.material);
      m.userData.tiempo = [a, b];
      m.castShadow = true;
      this.partes.push(m);
      this.add(m);
    }
    const nudo = new THREE.Mesh(new THREE.SphereGeometry(ancho * .72, 12, 10), this.material);
    nudo.position.copy(k);
    nudo.scale.set(1.15, .9, .75);
    nudo.userData.tiempo = [.55, .62];
    nudo.userData.nudo = true;
    this.partes.push(nudo);
    this.add(nudo);
  }

  anudar(v) {
    this.avance = v;
    for (const m of this.partes) {
      const [a, b] = m.userData.tiempo;
      const t = suave(tramo(v, a, b));
      m.visible = t > 0;
      if (!m.userData.nudo) m.geometry.setDrawRange(0, Math.floor(m.geometry.userData.total * t / 6) * 6);
    }
  }
}
