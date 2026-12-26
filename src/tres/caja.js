// La Caja sorpresa: Tallo por fuera con logotipo Cachete, betabel con flores al abrirla.
import * as THREE from 'three';
import marca from '../marca.json';
import { PALETA } from '../datos.js';
import { u } from '../comun.js';
import { texturaPapel } from './petalos.js';

const papel = (color, map) => new THREE.MeshLambertMaterial({ color: map ? '#ffffff' : color, map: map || texturaPapel() });

function textura(w, h, pintar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  pintar(c.getContext('2d'), t);
  return t;
}

function frente() {
  return textura(1024, 320, (x) => {
    x.fillStyle = PALETA.tallo;
    x.fillRect(0, 0, 1024, 320);
    const [bx, by, bw, bh] = marca.logos.h.caja;
    const k = 720 / bw;
    x.translate(512 - (bw * k) / 2, 160 - (bh * k) / 2);
    x.scale(k, k);
    x.translate(-bx, -by);
    x.fillStyle = PALETA.cachete;
    x.fill(new Path2D(marca.logos.h.d), 'evenodd');
  });
}

function interior() {
  return textura(1024, 600, (x, t) => {
    x.fillStyle = PALETA.betabel;
    x.fillRect(0, 0, 1024, 600);
    [['camada-pepa', 800, 200, 260], ['camada-nena', 920, 70, 120], ['camada-nona', 650, 430, 130], ['camada-nena', 190, 420, 200], ['camada-lola', 340, 130, 150], ['camada-pepa', 120, 110, 100]].forEach(([n, px, py, l]) => {
      const img = new Image();
      img.onload = () => { x.drawImage(img, px - l / 2, py - l / 2, l, (l * img.height) / img.width); t.needsUpdate = true; };
      img.src = u(`marca/${n}.svg`);
    });
  });
}

export class Caja extends THREE.Group {
  constructor() {
    super();
    const W = 3.6, D = 2.2, H = 1.05, G = .07;
    const tallo = papel(PALETA.tallo);
    const beta = papel(PALETA.betabel);
    const logo = papel(null, frente());
    const pared = (w, h, d, mats, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    // caras: +x, -x, +y, -y, +z, -z
    this.add(
      pared(W, G, D, beta, 0, 0, 0),
      pared(W, H, G, [tallo, tallo, tallo, tallo, logo, beta], 0, H / 2, D / 2),
      pared(W, H, G, [tallo, tallo, tallo, tallo, beta, tallo], 0, H / 2, -D / 2),
      pared(G, H, D, [tallo, beta, tallo, tallo, tallo, tallo], W / 2, H / 2, 0),
      pared(G, H, D, [beta, tallo, tallo, tallo, tallo, tallo], -W / 2, H / 2, 0),
    );
    this.tapa = new THREE.Group();
    this.tapa.position.set(0, H + .02, -D / 2);
    const dentro = papel(null, interior());
    this.tapa.add(pared(W + .08, G, D + .06, [tallo, tallo, tallo, dentro, tallo, tallo], 0, 0, D / 2));
    this.tapa.add(pared(W + .08, .22, G, tallo, 0, -.1, D + .03));
    this.add(this.tapa);

    this.listones = new THREE.Group();
    const cinta = papel(PALETA.cachete);
    const a = pared(.2, .04, D + .14, cinta, 0, H + .08, 0);
    const b = pared(W + .16, .04, .2, cinta, 0, H + .081, 0);
    this.listones.add(a, b);
    for (const s of [-1, 1]) {
      const lazo = new THREE.Mesh(new THREE.TorusGeometry(.26, .065, 8, 24), cinta);
      lazo.position.set(s * .27, H + .2, 0);
      lazo.rotation.set(-1.15, 0, s * .35);
      lazo.scale.set(1.15, .7, 1);
      this.listones.add(lazo);
    }
    this.add(this.listones);
    this.abrir(1);
    this.atar(0);
    this.alto = H;
  }

  abrir(v) { this.tapa.rotation.x = -v * 1.95; }

  atar(v) {
    this.listones.visible = v > 0;
    const [a, b, ...lazos] = this.listones.children;
    a.scale.z = Math.max(.001, Math.min(1, v * 2));
    b.scale.x = Math.max(.001, Math.min(1, v * 2 - .4));
    lazos.forEach((l) => { l.visible = v > .7; l.scale.setScalar(Math.max(0, (v - .7) / .3)); l.scale.y *= .7; });
  }
}
