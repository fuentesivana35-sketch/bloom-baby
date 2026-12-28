// Lo mínimo para pintar la portada y usar el menú. El resto del sitio se carga
// con el primer gesto de la persona (o solo, a los 12 segundos).
import '@fontsource/chonburi/latin-400.css';
import '@fontsource-variable/instrument-sans';
import './estilos.css';

const $ = (s) => document.querySelector(s);
let carga = null;
function cargar() {
  carga ||= import('./main.js').then((app) => {
    // primero las secciones, y en otra tarea el 3D
    setTimeout(app.iniciar3d, 60);
    return app;
  });
  return carga;
}

const GESTOS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];
const alPrimerGesto = () => {
  GESTOS.forEach((g) => removeEventListener(g, alPrimerGesto));
  cargar();
};
GESTOS.forEach((g) => addEventListener(g, alPrimerGesto, { passive: true }));

// ---------- menú ----------
const abre = $('.menu-abre');
const cerrarMenu = () => { abre.setAttribute('aria-expanded', 'false'); $('.menu').classList.remove('abierto'); };
abre.addEventListener('click', () => {
  const si = abre.getAttribute('aria-expanded') !== 'true';
  abre.setAttribute('aria-expanded', si);
  $('.menu').classList.toggle('abierto', si);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('.menu').classList.contains('abierto')) { cerrarMenu(); abre.focus(); } });
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const id = a.getAttribute('href').slice(1);
  const destino = id === 'camada' ? 'camada' : document.getElementById(id);
  if (!destino) return;
  e.preventDefault();
  cerrarMenu();
  history.replaceState(null, '', '#' + id);
  (await cargar()).irA(destino);
});

// al entrar con un ancla (o recargar a media página) se carga de inmediato
const ancla = location.hash.slice(1);
if (ancla) {
  cargar().then((app) => requestAnimationFrame(() => app.irA(ancla === 'camada' ? 'camada' : document.getElementById(ancla) || $('#inicio'), { foco: false })));
} else if (scrollY > 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) cargar();
else addEventListener('load', () => setTimeout(cargar, 12000), { once: true });
