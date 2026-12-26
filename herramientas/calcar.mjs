// Calca las máscaras a SVG y compone los cuatro patrones.
// Uso: node herramientas/calcar.mjs <carpeta_temporal>
import fs from 'node:fs';
import path from 'node:path';
import potrace from 'potrace';

const tmp = process.argv[2];
const raiz = path.resolve(import.meta.dirname, '..');
const destino = path.join(raiz, 'public', 'marca');
fs.mkdirSync(destino, { recursive: true });
const C = { cachete: '#F7A6C3', tallo: '#0F3D2E', talco: '#FFF8EC', polen: '#FBE5A0', rocio: '#BDE5D5', betabel: '#7C1338', amapola: '#F0633E' };

const trazar = (archivo) => new Promise((ok, mal) => {
  potrace.trace(path.join(tmp, archivo), { turdSize: 12, optTolerance: 0.3, alphaMax: 1.1 }, (e, svg) => {
    if (e) return mal(e);
    ok((svg.match(/ d="([^"]*)"/) || [, ''])[1]);
  });
});

const trazos = JSON.parse(fs.readFileSync(path.join(tmp, 'trazos.json')));
const formas = {};
for (const [nombre, t] of Object.entries(trazos)) {
  const capas = [];
  for (const c of t.capas) capas.push({ color: c.color, d: await trazar(c.archivo) });
  formas[nombre] = { w: t.ancho, h: t.alto, capas };
}

const svg = (vb, cuerpo, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${extra}>${cuerpo}</svg>`;
const cuerpoDe = (f, mapa = {}) => f.capas.map((c) => `<path fill="${C[mapa[c.color] || c.color]}" fill-rule="evenodd" d="${c.d}"/>`).join('');
for (const [nombre, f] of Object.entries(formas)) {
  fs.writeFileSync(path.join(destino, `${nombre}.svg`), svg(`0 0 ${f.w} ${f.h}`, cuerpoDe(f)));
}

const logos = JSON.parse(fs.readFileSync(path.join(tmp, 'logos.json')));
for (const [k, l] of Object.entries(logos)) {
  fs.writeFileSync(path.join(destino, `logo-${k}.svg`), svg(l.caja.join(' '), `<path fill="${C.tallo}" fill-rule="evenodd" d="${l.d}"/>`));
}
fs.writeFileSync(path.join(raiz, 'src', 'marca.json'), JSON.stringify({
  logos,
  sello: formas.sello,
  flor: formas.flor,
}));

// ----- patrones: mosaicos sin costura hechos con las formas calcadas -----
let defs = new Map();
const usar = (clave, cuerpo) => { defs.set(clave, cuerpo); return `#${clave}`; };
const pon = (nombre, x, y, lado, mapa = {}, giro = 0) => {
  const f = formas[nombre];
  const k = lado / Math.max(f.w, f.h);
  const id = usar(`${nombre}-${Object.values(mapa).join('') || 'o'}`, cuerpoDe(f, mapa));
  return `<use href="${id}" transform="translate(${x} ${y}) rotate(${giro}) scale(${k.toFixed(4)}) translate(${-f.w / 2} ${-f.h / 2})"/>`;
};
// repite en los bordes para que el mosaico cierre
const envuelto = (w, h, items) => {
  let s = '';
  for (const it of items) for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) s += it(dx, dy);
  return s;
};
const guardar = (n, w, h, cuerpo) => {
  const d = [...defs].map(([id, c]) => `<g id="${id}">${c}</g>`).join('');
  defs = new Map();
  fs.writeFileSync(path.join(destino, `patron-${n}.svg`), svg(`0 0 ${w} ${h}`, `<defs>${d}</defs>${cuerpo}`, ` width="${w}" height="${h}"`));
};

// Rayas
{
  let s = `<rect width="300" height="300" fill="${C.talco}"/>`;
  for (let x = 0; x < 300; x += 100) s += `<rect x="${x}" width="50" height="300" fill="${C.cachete}"/>`;
  const b = {}; const v = { betabel: 'tallo', polen: 'cachete' };
  const lista = [
    ['camada-pepa', 48, 48, 100, b], ['camada-pepa', 150, 20, 84, v], ['camada-pepa', 250, 68, 92, b],
    ['camada-nena', 92, 122, 82, b], ['camada-pepa', 205, 130, 96, v], ['camada-nena', 10, 172, 72, v],
    ['camada-pepa', 122, 212, 98, b], ['camada-nena', 240, 205, 86, b], ['camada-nena', 40, 262, 80, b], ['camada-pepa', 190, 286, 80, v],
  ];
  s += envuelto(300, 300, lista.map(([n, x, y, l, m]) => (dx, dy) => pon(n, x + dx, y + dy, l, m)));
  guardar('rayas', 300, 300, s);
}
// Vivero
{
  let s = `<rect width="300" height="330" fill="${C.rocio}"/>`;
  const orden = [['camada-chiqui', 'camada-tito', 'camada-rama'], ['camada-tito', 'camada-rama', 'camada-chiqui'], ['camada-rama', 'camada-chiqui', 'camada-tito']];
  orden.forEach((fila, j) => fila.forEach((n, i) => { s += pon(n, 50 + i * 100, 55 + j * 110, 82); }));
  guardar('vivero', 300, 330, s);
}
// Colcha
{
  const fondos = ['cachete', 'polen', 'betabel', 'rocio'];
  const motivo = {
    cachete: ['camada-nena', { polen: 'betabel', betabel: 'cachete' }],
    polen: ['camada-lola', { talco: 'tallo' }],
    betabel: ['camada-nona', { betabel: 'cachete', cachete: 'polen' }],
    rocio: ['camada-pepa', { betabel: 'tallo', polen: 'rocio' }],
  };
  let s = '';
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const f = fondos[(i + [0, 2, 1, 3][j]) % 4];
    s += `<rect x="${i * 100}" y="${j * 100}" width="100" height="100" fill="${C[f]}"/>`;
    s += pon(motivo[f][0], i * 100 + 50, j * 100 + 50, 78, motivo[f][1]);
  }
  guardar('colcha', 400, 400, s);
}
// Confeti
{
  const f = formas.flor;
  const colores = ['cachete', 'polen', 'rocio', 'cachete', 'talco'];
  let s = `<rect width="300" height="300" fill="${C.tallo}"/>`;
  const k = 34 / Math.max(f.w, f.h);
  let n = 0;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) {
    const x = 30 + i * 60 + (j % 2 ? 30 : 0);
    const y = 25 + j * 50;
    const color = C[colores[n++ % colores.length]];
    for (const dx of x > 270 ? [0, -300] : [0]) {
      const id = usar(`conf-${color.slice(1)}`, f.capas.map((c) => `<path fill="${color}" d="${c.d}"/>`).join(''));
      s += `<use href="${id}" transform="translate(${x + dx} ${y}) scale(${k.toFixed(4)}) translate(${-f.w / 2} ${-f.h / 2})"/>`;
    }
  }
  guardar('confeti', 300, 300, s);
}
console.log('SVG:', fs.readdirSync(destino).length);
