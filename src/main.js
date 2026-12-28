// Todo lo que no hace falta para pintar la portada. Lo carga arranque.js.
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SUCURSALES, PALETA, HORARIO } from './datos.js';
import { estadoInicial } from './logica.js';
import { $, $$, gsap, quieto, esMovil, tramo, revelar } from './comun.js';
import { motor, iniciarMotor, etapa, puede3d } from './tres/motor.js';
import { T } from './escenas/tiempos.js';
import { iniciarArmador } from './ui/armador.js';
import { iniciarEntrega, logoSVG } from './ui/entrega.js';
import { iniciarRamos, iniciarSucursales } from './ui/ramos.js';

gsap.registerPlugin(ScrollTrigger);
const estado = estadoInicial();
const html = document.documentElement;
const hay3d = puede3d();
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
export function irA(destino, { foco = true } = {}) {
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
  etapa($('#escena-pelicula'), (lib) => lib.crearPelicula(() => progreso));
  etapa($('#escena-cierre'), (lib) => lib.crearCierre(progresoCierre));
}

// El 3D se pide aparte, cuando la página ya responde.
export async function iniciar3d() {
  if (!hay3d) return;
  try {
    const lib = await import('./tres/todo.js');
    await new Promise((r) => setTimeout(r));
    if (iniciarMotor(lib)) return;
  } catch { /* sin 3D: queda la versión fija */ }
  html.classList.add('quieto');
}

ScrollTrigger.refresh();
new ResizeObserver(() => lenis?.resize()).observe(document.body);
window.__bloom = { estado, motor, irA, T, posPelicula, esMovil, logoSVG };
