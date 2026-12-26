// Página de prueba: todas las plantas, su apertura y sus colores junto a la imagen del catálogo.
import '@fontsource/chonburi';
import '@fontsource-variable/instrument-sans';
import './estilos.css';
import * as THREE from 'three';
import { FLORES, COMPANIA, TINTES } from './datos.js';
import { crearPlanta, RAMAS, RADIO, inclinacion } from './tres/especies.js';
import { ponerLuz, sueloSombra } from './tres/luz.js';

const todas = [
  ...FLORES,
  ...COMPANIA.map((c) => ({ ...c, colores: [''] })),
  { id: 'cosmos', nombre: 'Cosmos (Lola)', colores: ['blanco'], sinImagen: true },
];

const raiz = document.querySelector('#prueba');
raiz.className = 'prueba';
raiz.innerHTML = `
  <header class="prueba-cabeza">
    <h1>Prueba de flores</h1>
    <p>A la izquierda el modelo de papel; a la derecha, la imagen del catálogo.</p>
    <label class="deslizador">Apertura de todas <input type="range" min="0" max="100" value="100" data-todas> <output>100%</output></label>
  </header>
  <div class="prueba-rejilla">
    ${todas.map((f) => `
    <article class="tarjeta" data-id="${f.id}">
      <div class="prueba-par">
        <div class="prueba-3d" data-vista></div>
        ${f.sinImagen ? '<div class="prueba-sin">Sin imagen: no está en el catálogo</div>' : `<img src="${import.meta.env.BASE_URL}img/flor-${f.id}.webp" alt="${f.nombre} en el catálogo" >`}
      </div>
      <h2>${f.nombre}</h2>
      <label class="deslizador">Apertura <input type="range" min="0" max="100" value="100"> <output>100%</output></label>
      <div class="muestras" role="group" aria-label="Colores">
        ${f.colores.filter(Boolean).map((c, i) => `<button type="button" class="muestra" data-color="${c}" aria-pressed="${i === 0}" style="--c:${TINTES[c]}"><span class="solo-lector">${c}</span></button>`).join('')}
      </div>
    </article>`).join('')}
  </div>`;

// Un solo renderizador dibuja cada tarjeta y copia el resultado a su lienzo.
const L = 360;
const render = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
render.setSize(L, L);
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFShadowMap;

const vistas = todas.map((f) => {
  const art = raiz.querySelector(`[data-id="${f.id}"]`);
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = L;
  art.querySelector('[data-vista]').append(lienzo);
  const escena = new THREE.Scene();
  ponerLuz(escena, { alcance: 2.5, mapa: 512 });
  const camara = new THREE.PerspectiveCamera(28, 1, .1, 50);
  const esRama = RAMAS.has(f.id);
  camara.position.set(0, 0, esRama ? 4.6 : 4.2 * Math.max(.75, RADIO[f.id] + .12));
  // el tulipán crece hacia arriba: se encuadra más alto
  const sube = f.id === 'tulipan' ? .5 : 0;
  camara.position.y = sube;
  camara.lookAt(0, sube, 0);
  const suelo = sueloSombra(20);
  suelo.position.z = -1;
  escena.add(suelo);
  const v = { f, art, escena, camara, ctx: lienzo.getContext('2d'), color: f.colores[0], apertura: 1, sucia: true };
  const armar = () => {
    if (v.planta) { escena.remove(v.planta); v.planta.userData.soltar(); }
    v.planta = crearPlanta(f.id, v.color, v.apertura);
    if (!esRama) v.planta.rotation.x = inclinacion(f.id);
    escena.add(v.planta);
    v.sucia = true;
  };
  v.armar = armar;
  armar();
  const rango = art.querySelector('input');
  rango.addEventListener('input', () => fijar(v, rango.value));
  art.querySelectorAll('.muestra').forEach((b) => b.addEventListener('click', () => {
    v.color = b.dataset.color;
    art.querySelectorAll('.muestra').forEach((x) => x.setAttribute('aria-pressed', x === b));
    armar();
  }));
  return v;
});

function fijar(v, pct) {
  v.apertura = pct / 100;
  v.planta.userData.abrir(v.apertura);
  v.art.querySelector('input').value = pct;
  v.art.querySelector('output').textContent = `${pct}%`;
  v.sucia = true;
}
const general = raiz.querySelector('[data-todas]');
general.addEventListener('input', () => {
  general.nextElementSibling.textContent = `${general.value}%`;
  vistas.forEach((v) => fijar(v, general.value));
});

function cuadro() {
  for (const v of vistas) {
    if (!v.sucia) continue;
    v.sucia = false;
    render.render(v.escena, v.camara);
    v.ctx.clearRect(0, 0, L, L);
    v.ctx.drawImage(render.domElement, 0, 0, L, L);
  }
  requestAnimationFrame(cuadro);
}
cuadro();
window.__prueba = { fijarTodas: (p) => vistas.forEach((v) => fijar(v, p)) };
