import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);
CustomEase.create('flor', '.2,.8,.2,1');
export { gsap };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const u = (ruta) => import.meta.env.BASE_URL + ruta;
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esMovil = () => matchMedia('(max-width: 899px)').matches;
export const acotar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const tramo = (v, a, b) => acotar((v - a) / (b - a));
export const suave = (t) => t * t * (3 - 2 * t);
export const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const icono = (n) => `<img class="icono" src="${u(`marca/icono-${n}.svg`)}" alt="" width="40" height="40">`;

// Entrada del book: 600 ms, sube 28 px y aparece, con 110 ms entre elementos.
const vistos = new IntersectionObserver((entradas) => {
  let i = 0;
  for (const e of entradas) {
    if (!e.isIntersecting) continue;
    e.target.style.transitionDelay = `${i++ * 110}ms`;
    e.target.classList.add('visto');
    vistos.unobserve(e.target);
  }
}, { rootMargin: '0px 0px -8% 0px' });
export const revelar = (raiz = document) => $$('[data-entra]:not(.visto)', raiz).forEach((el) => vistos.observe(el));

// Avisa a todo el sitio que cambió el pedido.
export const bus = new EventTarget();
export const avisar = (que) => bus.dispatchEvent(new CustomEvent('cambio', { detail: que }));
export const alCambiar = (fn) => bus.addEventListener('cambio', (e) => fn(e.detail));
