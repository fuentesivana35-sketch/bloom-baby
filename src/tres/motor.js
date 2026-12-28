// Un solo renderizador que se muda a la escena más visible. Baja la calidad en equipos lentos.
// Aquí no se importa Three.js: llega después, en `lib`.
import { quieto } from '../comun.js';

export const motor = { ok: false, calidad: 2, activa: null, lib: null };
const etapas = [];
let render = null;

export const puede3d = () => !quieto && !/[?&]sin3d\b/.test(location.search) && 'WebGL2RenderingContext' in window;

export function iniciarMotor(lib) {
  try {
    render = lib.crearRender();
  } catch {
    return false;
  }
  motor.lib = lib;
  render.domElement.className = 'lienzo';
  render.domElement.setAttribute('aria-hidden', 'true');
  render.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    motor.ok = false;
    document.documentElement.classList.remove('con3d');
    render.domElement.remove();
  });
  motor.ok = true;
  motor.render = render;
  document.documentElement.classList.add('con3d');
  requestAnimationFrame(cuadro);
  return true;
}

/* crear() devuelve { escena, camara, cuadro(t, dt), ajustar(ancho, alto), entrar?(), calidad?(n) } */
export function etapa(el, crear) {
  const e = { el, crear, obj: null, w: 0, h: 0 };
  etapas.push(e);
  return {
    get obj() { return e.obj; },
    preparar() {
      if (!motor.ok) return null;
      if (!e.obj) e.obj = e.crear(motor.lib);
      return e.obj;
    },
  };
}

function visible(el) {
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return 0;
  const alto = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
  const ancho = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
  return Math.max(0, alto) * Math.max(0, ancho);
}

let antes = 0;
let lentos = 0;
let medidos = 0;
function aplicarCalidad() {
  render.shadowMap.enabled = motor.calidad > 0;
  for (const e of etapas) {
    e.w = 0;
    e.obj?.calidad?.(motor.calidad);
    e.obj?.escena.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  }
}

function cuadro(ms) {
  if (!motor.ok) return;
  requestAnimationFrame(cuadro);
  const dt = Math.min(.05, (ms - antes) / 1000 || .016);
  const real = ms - antes;
  antes = ms;

  let mejor = null;
  let area = 0;
  for (const e of etapas) {
    const a = visible(e.el);
    // histéresis para no saltar entre dos escenas parecidas
    const peso = e === motor.activa ? a * 1.15 : a;
    if (peso > area) { area = peso; mejor = e; }
  }
  if (!mejor) return;
  if (!mejor.obj) mejor.obj = mejor.crear(motor.lib);

  if (mejor !== motor.activa) {
    const vieja = motor.activa;
    if (vieja?.obj && render.domElement.parentNode === vieja.el) {
      // deja una foto en la escena que se queda atrás
      render.render(vieja.obj.escena, vieja.obj.camara);
      let foto = vieja.el.querySelector(':scope > canvas.foto');
      if (!foto) {
        foto = document.createElement('canvas');
        foto.className = 'lienzo foto';
        foto.setAttribute('aria-hidden', 'true');
        vieja.el.prepend(foto);
      }
      foto.width = render.domElement.width;
      foto.height = render.domElement.height;
      foto.getContext('2d').drawImage(render.domElement, 0, 0);
      foto.hidden = false;
    }
    motor.activa = mejor;
    const foto = mejor.el.querySelector(':scope > canvas.foto');
    if (foto) foto.hidden = true;
    mejor.el.prepend(render.domElement);
    mejor.w = 0;
    mejor.obj.entrar?.();
  }

  const w = mejor.el.clientWidth;
  const h = mejor.el.clientHeight;
  if (w !== mejor.w || h !== mejor.h || render._de !== mejor) {
    mejor.w = w; mejor.h = h; render._de = mejor;
    const tope = [1, 1.3, 1.75][motor.calidad];
    render.setPixelRatio(Math.min(devicePixelRatio, tope));
    render.setSize(w, h, false);
    mejor.obj.camara.aspect = w / h;
    mejor.obj.ajustar?.(w, h);
    mejor.obj.camara.updateProjectionMatrix();
  }
  mejor.obj.cuadro?.(ms / 1000, dt);
  render.render(mejor.obj.escena, mejor.obj.camara);
  mejor.el.classList.add('pintada'); // ya se puede retirar la imagen fija

  // calidad automática
  if (real < 250 && !document.hidden) {
    medidos++;
    if (real > 24) lentos++;
    if (medidos >= 120) {
      if (lentos > 60 && motor.calidad > 0) { motor.calidad--; aplicarCalidad(); }
      medidos = lentos = 0;
    }
  }
}
