// Sistema común de pétalos: toda planta es una sola geometría y un material.
// Cada pétalo es una tira de papel que se dobla en el shader según `apertura` (0 a 1),
// así una flor se abre pétalo por pétalo sin escalarse y se puede instanciar.
import * as THREE from 'three';

export function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Contornos de pétalo: medio ancho (0..1) a lo largo del pétalo v (0..1)
export const FORMAS = {
  redondo: (v) => Math.pow(Math.sin(Math.PI * Math.min(1, v * .82 + .06)), .6) * (v > .9 ? Math.sqrt(Math.max(0, 1 - ((v - .9) / .1) ** 2)) * .8 + .2 : 1),
  abanico: (v) => (.16 + .84 * Math.pow(v, .65)) * (v > .72 ? Math.sqrt(Math.max(0, 1 - ((v - .72) / .29) ** 2)) : 1),
  punta: (v) => Math.pow(Math.sin(Math.PI * Math.min(1, v * .93 + .03)), .85),
  lengua: (v) => (v < .15 ? .45 + v * 3.66 : 1) * (v > .7 ? Math.sqrt(Math.max(0, 1 - ((v - .7) / .31) ** 2)) : 1),
  hoja: (v) => Math.sin(Math.PI * Math.min(1, v * .96 + .02)),
  disco: (v) => Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)),
  tira: (v) => (v > .95 ? .6 : 1),
};

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tmpColor = new THREE.Color();

export class Planta {
  constructor(semilla = 1) {
    this.rnd = azar(semilla);
    this.d = { position: [], color: [], uv: [], aBase: [], aDir: [], aUp: [], aForma: [], aGiro: [], aMas: [] };
    this.idx = [];
    this.n = 0;
  }

  j(x) { return (this.rnd() - .5) * 2 * x; }

  vertice(p, col, uv, base, dir, up, forma, giro, mas) {
    const d = this.d;
    d.position.push(p[0], p[1], p[2]);
    tmpColor.set(col);
    d.color.push(tmpColor.r, tmpColor.g, tmpColor.b);
    d.uv.push(uv[0], uv[1]);
    d.aBase.push(base.x, base.y, base.z);
    d.aDir.push(dir.x, dir.y, dir.z);
    d.aUp.push(up.x, up.y, up.z);
    d.aForma.push(forma[0], forma[1], forma[2], forma[3]);
    d.aGiro.push(giro[0], giro[1], giro[2], giro[3]);
    d.aMas.push(mas[0], mas[1], mas[2]);
    return this.n++;
  }

  /* Un pétalo que se dobla.
     base/eje/az: de dónde sale. largo, ancho, forma.
     cerrado/abierto: elevación (radianes) respecto al plano de la flor.
     curvaC/curvaA: cuánto se curva a lo largo. copa: curvatura transversal.
     inicio: en qué parte de la apertura empieza a moverse (0..0.6). */
  petalo(o) {
    const {
      base = V(), eje = V(0, 1, 0), az = 0, radio = 0, alto = 0,
      largo = 1, ancho = .4, forma = 'redondo', color = '#fff', color2,
      cerrado = 1.45, abierto = .2, curvaC = .5, curvaA = .2, copa = .25,
      inicio = 0, onda = 0, ondas = 3, nu = 6, nv = 8, giro = 0,
    } = o;
    const up = eje.clone().normalize();
    const lado = Math.abs(up.y) > .95 ? V(1, 0, 0) : V(0, 1, 0).cross(up).normalize();
    const dir = lado.clone().applyAxisAngle(up, az);
    const b = base.clone().addScaledVector(dir, radio).addScaledVector(up, alto);
    const contorno = FORMAS[forma];
    const inicioV = this.n;
    const fase = this.rnd() * 6.28;
    const desbalance = this.j(.1);
    for (let iv = 0; iv <= nv; iv++) {
      const v = iv / nv;
      for (let iu = 0; iu <= nu; iu++) {
        const u = (iu / nu) * 2 - 1;
        const medio = contorno(v) * ancho * .5 * (1 + u * desbalance);
        const x = u * Math.max(medio, ancho * .012);
        let s = v * largo;
        let rizo = 0;
        if (onda && v > .55) {
          const k = (v - .55) / .45;
          rizo = Math.sin(u * ondas * Math.PI + fase) * onda * k * largo;
          s += Math.cos(u * ondas * Math.PI * 1.3 + fase) * onda * .5 * k * largo;
        }
        const borde = Math.max(Math.abs(u) > .99 ? 1 : 0, iv === nv ? 1 : 0);
        const col = color2 && v < .34 ? color2 : color;
        this.vertice([0, 0, 0], col, [u * .5 + .5, v], b, dir, up,
          [x, s, largo, copa * u * u * Math.abs(medio) + rizo],
          [cerrado, abierto, curvaC, curvaA],
          [inicio, borde, giro]);
      }
    }
    const w = nu + 1;
    for (let iv = 0; iv < nv; iv++) {
      for (let iu = 0; iu < nu; iu++) {
        const a = inicioV + iv * w + iu;
        this.idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
      }
    }
  }

  // Corona de pétalos alrededor del eje, ninguno igual a otro.
  corona(n, o, desfase = 0) {
    for (let i = 0; i < n; i++) {
      this.petalo({
        ...o,
        az: (i / n) * Math.PI * 2 + desfase + this.j(.09),
        largo: o.largo * (1 + this.j(.07)),
        ancho: o.ancho * (1 + this.j(.09)),
        abierto: (o.abierto ?? .2) + this.j(.07),
        curvaA: (o.curvaA ?? .2) + this.j(.12),
        inicio: (o.inicio ?? 0) + this.rnd() * .06,
      });
    }
  }

  // Pieza rígida (centros, bolitas, tallos). `abre` la separa al florecer: 0 = no se mueve.
  solido(geo, color, { pos, escala, rot, abre = 0, inicio = 0 } = {}) {
    const g = geo.clone();
    const m = new THREE.Matrix4().compose(
      pos || V(),
      new THREE.Quaternion().setFromEuler(rot || new THREE.Euler()),
      escala || V(1, 1, 1),
    );
    g.applyMatrix4(m);
    const p = g.attributes.position;
    const nor = g.attributes.normal;
    const base = this.n;
    const cero = V();
    for (let i = 0; i < p.count; i++) {
      this.vertice([p.getX(i), p.getY(i), p.getZ(i)], color, [p.getX(i) * .7 + .5, p.getZ(i) * .7 + p.getY(i) * .7 + .5],
        cero, cero, V(nor.getX(i), nor.getY(i), nor.getZ(i)), [0, 0, 0, abre], [0, 0, 0, 0], [inicio, 0, 0]);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(base + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.idx.push(base + i);
    g.dispose();
  }

  // Varita entre dos puntos (ramitas)
  rama(a, b, grosor, color, abre = 0) {
    const d = b.clone().sub(a);
    const len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    this.solido(CILINDRO, color, {
      pos: a.clone().add(b).multiplyScalar(.5),
      escala: V(grosor, len, grosor),
      rot: new THREE.Euler().setFromQuaternion(q),
      abre,
    });
  }

  geometria() {
    const g = new THREE.BufferGeometry();
    const tam = { position: 3, color: 3, uv: 2, aBase: 3, aDir: 3, aUp: 3, aForma: 4, aGiro: 4, aMas: 3 };
    for (const [k, v] of Object.entries(this.d)) g.setAttribute(k, new THREE.Float32BufferAttribute(v, tam[k]));
    g.setAttribute('normal', g.getAttribute('aUp'));
    g.setIndex(this.idx);
    g.boundingSphere = new THREE.Sphere(V(0, .3, 0), 3);
    g.boundingBox = new THREE.Box3(V(-2, -2, -2), V(2, 2.5, 2));
    return g;
  }
}

export const ESFERA = new THREE.SphereGeometry(1, 10, 8);
export const BOLITA = new THREE.IcosahedronGeometry(1, 1);
export const CILINDRO = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);

// ---------- textura de papel ----------
let papelTex = null;
export function texturaPapel() {
  if (papelTex) return papelTex;
  const t = 256;
  const c = document.createElement('canvas');
  c.width = c.height = t;
  const x = c.getContext('2d');
  x.fillStyle = '#f2f2f2';
  x.fillRect(0, 0, t, t);
  const r = azar(7);
  const img = x.getImageData(0, 0, t, t);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 232 + r() * 23;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
  }
  x.putImageData(img, 0, 0);
  for (let i = 0; i < 900; i++) {
    x.strokeStyle = r() > .5 ? 'rgba(255,255,255,.5)' : 'rgba(120,110,100,.16)';
    x.lineWidth = .7;
    const px = r() * t, py = r() * t, a = r() * 6.28, l = 3 + r() * 8;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    x.stroke();
  }
  papelTex = new THREE.CanvasTexture(c);
  papelTex.wrapS = papelTex.wrapT = THREE.RepeatWrapping;
  papelTex.colorSpace = THREE.SRGBColorSpace;
  return papelTex;
}

// ---------- shader ----------
const DECL = /* glsl */`
attribute vec3 aBase; attribute vec3 aDir; attribute vec3 aUp;
attribute vec4 aForma; attribute vec4 aGiro; attribute vec3 aMas;
uniform float uApertura;
#ifdef USE_INSTANCING
  attribute float aAbre;
#endif
varying float vBorde;
float aperturaLocal() {
  float ap = uApertura;
  #ifdef USE_INSTANCING
    ap *= aAbre;
  #endif
  float t = clamp((ap - aMas.x) / max(1.0 - aMas.x, 0.001), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
void doblar(out vec3 p, out vec3 n) {
  float t = aperturaLocal();
  if (aForma.z <= 0.0) {
    // pieza rígida: se junta hacia el eje cuando está cerrada
    float k = mix(1.0 - aForma.w, 1.0, t);
    p = vec3(position.x * k, position.y, position.z * k);
    n = aUp;
    return;
  }
  float ang = mix(aGiro.x, aGiro.y, t);
  float curva = mix(aGiro.z, aGiro.w, t);
  float s = aForma.y;
  float kk = curva / aForma.z;
  float a = ang + kk * s;
  float radial, alto;
  if (abs(kk) < 0.001) { radial = cos(ang) * s; alto = sin(ang) * s; }
  else { radial = (sin(a) - sin(ang)) / kk; alto = (cos(ang) - cos(a)) / kk; }
  vec3 tg = normalize(cross(aUp, aDir));
  vec3 adelante = aDir * cos(a) + aUp * sin(a);
  vec3 nor = -aDir * sin(a) + aUp * cos(a);
  float cerrar = 1.0 - (1.0 - t) * 0.22;
  float giro = aMas.z * (1.0 - t);
  vec3 lat = tg * cos(giro) + nor * sin(giro);
  p = aBase + aDir * radial + aUp * alto + lat * aForma.x * cerrar + nor * aForma.w * (1.0 + (1.0 - t) * 0.35);
  float pend = aForma.x == 0.0 ? 0.0 : clamp(2.0 * aForma.w / aForma.x, -1.2, 1.2);
  n = normalize(nor - tg * pend + adelante * 0.001);
}
`;

function inyectar(shader, uniforms, conColor) {
  shader.uniforms.uApertura = uniforms.uApertura;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\n' + DECL)
    .replace('#include <begin_vertex>', 'vec3 transformed; vec3 nDoblada; doblar(transformed, nDoblada); vBorde = aMas.y;');
  if (conColor) {
    shader.vertexShader = shader.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 pTmp; vec3 objectNormal; doblar(pTmp, objectNormal);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vBorde;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), smoothstep(0.55, 1.0, vBorde) * 0.09);
        if (!gl_FrontFacing) diffuseColor.rgb *= 0.9;`);
  }
}

export function materialPapel(apertura = 1) {
  const uniforms = { uApertura: { value: apertura } };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: texturaPapel() });
  mat.onBeforeCompile = (s) => inyectar(s, uniforms, true);
  mat.customProgramCacheKey = () => 'petalo';
  const sombra = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  sombra.onBeforeCompile = (s) => inyectar(s, uniforms, false);
  sombra.customProgramCacheKey = () => 'petalo-sombra';
  return { mat, sombra, uniforms };
}
