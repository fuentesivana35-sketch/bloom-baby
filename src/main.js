import '@fontsource/chonburi';
import '@fontsource-variable/instrument-sans';
import './estilos.css';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import marca from './marca.json';
import { SUCURSALES, PALETA, HORARIO } from './datos.js';
import { estadoInicial } from './logica.js';
import { $, $$, gsap, quieto, esMovil, tramo, revelar } from './comun.js';
import { motor, iniciarMotor, etapa } from './tres/motor.js';
import { crearPelicula, T } from './escenas/pelicula.js';
import { crearCierre } from './escenas/cierre.js';
import { iniciarArmador } from './ui/armador.js';
import { iniciarEntrega, logoSVG } from './ui/entrega.js';
import { iniciarRamos, iniciarSucursales } from './ui/ramos.js';

gsap.registerPlugin(ScrollTrigger);
const estado = estadoInicial();
const html = document.documentElement;
const hay3d = iniciarMotor();
if (!hay3d) html.classList.add('quieto');

// ---------- scroll ----------
let lenis = null;
if (!quieto) {
  lenis = new Lenis({ lerp: .12, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

const pelicula = $('#pelicula');
const posPelicula = (p) => pelicula.offsetTop + p * (pelicula.offsetHeight - innerHeight);

// lleva directo a cada sección, sin obligar a ver la película
function irA(destino, { foco = true } = {}) {
  let el = destino;
  let y;
  if (el?.id === 'camada' || el === 'camada') {
    if (motor.ok) y = posPelicula(T.paradas[0]);
    else el = $('#camada-fija');
  }
  // el armador ocupa la pantalla completa
  const margen = el.id === 'inicio' ? 1e6 : el.id === 'armador' || el.id === 'cierre' ? 0 : 8;
  if (y === undefined) y = el.getBoundingClientRect().top + scrollY - margen;
  y = Math.max(0, y);
  if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else window.scrollTo(0, y);
  ScrollTrigger.update();
  if (foco && el?.focus) {
    el.setAttribute?.('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}

// ---------- menú ----------
const abre = $('.menu-abre');
const cerrarMenu = () => { abre.setAttribute('aria-expanded', 'false'); $('.menu').classList.remove('abierto'); };
abre.addEventListener('click', () => {
  const si = abre.getAttribute('aria-expanded') !== 'true';
  abre.setAttribute('aria-expanded', si);
  $('.menu').classList.toggle('abierto', si);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('.menu').classList.contains('abierto')) { cerrarMenu(); abre.focus(); } });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const id = a.getAttribute('href').slice(1);
  const destino = id === 'camada' ? 'camada' : document.getElementById(id);
  if (!destino) return;
  e.preventDefault();
  cerrarMenu();
  irA(destino);
  history.replaceState(null, '', '#' + id);
});

// ---------- portada: la segunda «o» se abre ----------
function portadaLogo() {
  const l = marca.logos.v;
  const partes = l.d.split(/(?=M)/);
  partes.splice(5, 1); // el hueco en forma de flor de la segunda «o»
  const cx = 329.95, cy = 80.4, R = 8.6, r = 5.6;
  const petalos = Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" data-x="${(Math.cos(a) * R).toFixed(2)}" data-y="${(Math.sin(a) * R).toFixed(2)}"/>`;
  }).join('');
  $('#portada-logo').innerHTML = `<svg viewBox="${l.caja.join(' ')}" role="img" aria-label="Bloom Baby"><path fill="${PALETA.cachete}" d="${partes.join('')}"/><g fill="${PALETA.tallo}" class="o-flor"><ellipse cx="${cx}" cy="${cy}" rx="3.4" ry="14"/>${petalos}</g></svg>`;
  const circulos = $$('#portada-logo circle');
  const centro = $('#portada-logo ellipse');
  if (quieto) return;
  gsap.set(circulos, { scaleX: .3, transformOrigin: '50% 50%' });
  gsap.timeline({ delay: .9 })
    .to(circulos, { x: (_, el) => +el.dataset.x, y: (_, el) => +el.dataset.y, scaleX: 1, duration: 1.2, ease: 'flor', stagger: .11 })
    .to(centro, { attr: { rx: 8, ry: 8 }, duration: 1.2, ease: 'flor' }, 0);
}
portadaLogo();

// ---------- película ----------
let progreso = 0;
const capas = Object.fromEntries($$('[data-capa]').map((c) => [c.dataset.capa, c]));
const nombres = $$('.camada-nombres li');
const ponerCapa = (el, v) => {
  el.style.opacity = v;
  el.style.visibility = v > .02 ? 'visible' : 'hidden';
  el.style.transform = `translateY(${(1 - v) * 28}px)`;
};
function actualizarPelicula() {
  const largo = pelicula.offsetHeight - innerHeight;
  progreso = largo > 0 ? Math.min(1, Math.max(0, (scrollY - pelicula.offsetTop) / largo)) : 0;
  const p = progreso;
  ponerCapa(capas.portada, 1 - tramo(p, .025, .08));
  ponerCapa(capas.pepa, tramo(p, .11, .15) * (1 - tramo(p, T.entrar[0] - .03, T.entrar[0] + .01)));
  ponerCapa(capas.camada, tramo(p, T.vuelo[0], T.vuelo[0] + .025));
  nombres.forEach((li, i) => {
    const d = Math.abs(p - T.paradas[i]);
    ponerCapa(li, 1 - tramo(d, .024, .038));
  });
  ponerCapa($('.camada-fin'), tramo(p, T.fin, T.fin + .04));
  ponerCapa($('.camada h2'), tramo(p, T.vuelo[0], T.vuelo[0] + .025) * (1 - tramo(p, T.fin, T.fin + .02)));
}
if (hay3d) {
  addEventListener('scroll', actualizarPelicula, { passive: true });
  addEventListener('resize', actualizarPelicula);
  actualizarPelicula();
}

// ---------- secciones ----------
const armador = iniciarArmador(estado, { irA });
iniciarEntrega(estado, { irA });
iniciarRamos(estado, { irA, armador });
iniciarSucursales(estado);
$('#pie-sucursales').innerHTML = SUCURSALES.map((s) => `<address><strong>${s.nombre}</strong><br>${s.calle}<br>${s.cp}<br><em>Dirección ficticia</em></address>`).join('') + `<p>${HORARIO}</p>`;
revelar();

// ---------- cierre ----------
const cierre = $('#cierre');
const progresoCierre = () => {
  const r = cierre.getBoundingClientRect();
  return Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / Math.max(1, r.height - innerHeight * .2)));
};
if (hay3d) {
  etapa($('#escena-pelicula'), () => crearPelicula(() => progreso));
  etapa($('#escena-cierre'), () => crearCierre(progresoCierre));
}

// al entrar con un ancla (o recargar) se respeta la sección
const ancla = location.hash.slice(1);
if (ancla) requestAnimationFrame(() => irA(ancla === 'camada' ? 'camada' : document.getElementById(ancla) || $('#inicio'), { foco: false }));
addEventListener('load', () => { ScrollTrigger.refresh(); lenis?.resize(); });
new ResizeObserver(() => lenis?.resize()).observe(document.body);
window.__bloom = { estado, motor, irA, T, posPelicula, esMovil, logoSVG };
