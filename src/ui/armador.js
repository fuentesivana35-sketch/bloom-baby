// Armador: controles accesibles que funcionan con o sin 3D.
import marca from '../marca.json';
import {
  TAMANOS, FLORES, NIVELES, COMPANIA, MAX_MANOJOS, PAPELES, COLORES_PAPEL, PATRONES, LISTONES, COLORES_LISTON,
  EXTRAS, TINTES, PALETA, SUGERENCIAS, AVISO_GATOS, NOTA_TEMPORADA, HORA_CORTE, INCLUYE,
} from '../datos.js';
import { TAM, FLOR, COMP, PAPEL, pesos, agregarFlor, quitarFlor, sobrantes, cambiarTamano, manojos, cuenta, completo } from '../logica.js';
import { $, $$, u, escapar, icono, avisar, alCambiar, gsap, quieto, esMovil } from '../comun.js';
import { etapa, motor } from '../tres/motor.js';
import { crearTaller } from '../escenas/taller.js';

const PASOS = [
  ['tamano', 'Tamaño'], ['flores', 'Flores'], ['compania', 'Compañía'], ['vistelo', 'Vístelo'], ['extras', 'Extras'], ['nombre', 'Ponle nombre'],
];

export function iniciarArmador(estado, { irA }) {
  const raiz = $('#armador');
  raiz.innerHTML = `
    <div class="armador">
      <div class="taller">
        <div class="escena" data-escena>
          <div class="respaldo" data-respaldo></div>
          <div class="etiqueta" data-etiqueta hidden></div>
          <div class="tijeras" data-tijeras hidden aria-hidden="true">
            <svg viewBox="0 0 80 80"><g class="hoja-a"><path d="M40 40 L74 18 L76 24 L44 44 Z"/><path d="M40 40 L20 56" stroke-width="7"/><circle cx="14" cy="60" r="9"/></g><g class="hoja-b"><path d="M40 40 L74 62 L76 56 L44 36 Z"/><path d="M40 40 L20 24" stroke-width="7"/><circle cx="14" cy="20" r="9"/></g></svg>
          </div>
          <div class="acta" data-acta hidden></div>
          <p class="contador" data-contador hidden></p>
        </div>
      </div>
      <div class="panel">
        <header>
          <h2 id="titulo-armador">Arma tu ramo</h2>
          <ol class="pasos">${PASOS.map(([id, n], i) => `<li><button type="button" data-paso="${id}"><span>${i + 1}</span>${n}</button></li>`).join('')}</ol>
        </header>
        <p class="solo-lector" aria-live="polite" data-voz></p>
        <div data-cuerpo></div>
        <footer class="panel-pie">
          <details class="desglose"><summary><span data-titulo-total>Tu ramo</span> <strong data-total>$0</strong></summary><div data-lineas></div></details>
          <div class="pie-botones">
            <button type="button" class="boton linea chico" data-atras>Atrás</button>
            <button type="button" class="boton chico" data-sigue>Siguiente</button>
          </div>
        </footer>
      </div>
    </div>
    <dialog class="dialogo" data-quitar aria-labelledby="titulo-quitar"></dialog>`;

  const elEscena = $('[data-escena]', raiz);
  const cuerpo = $('[data-cuerpo]', raiz);
  const etiqueta = $('[data-etiqueta]', raiz);
  const acta = $('[data-acta]', raiz);
  const voz = (t) => { $('[data-voz]', raiz).textContent = t; };
  let paso = 'tamano';
  let nivel = 'basico';
  const colorDe = Object.fromEntries(FLORES.map((f) => [f.id, f.colores[0]]));
  let apuntada = null;
  let origenNuevo = null;
  let nombrePrevio = '';

  const escena = etapa(elEscena, () => {
    const t = crearTaller(elEscena, { alApuntar: ponerEtiqueta });
    queueMicrotask(() => sincronizar({ rapido: true }));
    return t;
  });
  const taller = () => (motor.ok ? escena.obj : null);

  // ---------- etiqueta que sigue a la flor del jardín ----------
  function ponerEtiqueta(p) {
    if (!p || paso !== 'flores') { etiqueta.hidden = true; apuntada = null; return; }
    if (apuntada !== p.flor.id + colorDe[p.flor.id] + completo(estado)) {
      apuntada = p.flor.id + colorDe[p.flor.id] + completo(estado);
      etiqueta.innerHTML = `
        <strong>${p.flor.nombre}</strong><span>${pesos(p.flor.precio)}</span>
        <div class="muestras">${p.flor.colores.map((c) => muestra('etiqueta', c, c === colorDe[p.flor.id], TINTES[c])).join('')}</div>
        <button type="button" class="boton chico" data-cortar="${p.flor.id}" ${completo(estado) || !estado.tam ? 'disabled' : ''}>Cortar</button>`;
    }
    etiqueta.hidden = esMovil() || elEscena.classList.contains('cortando');
    // fija en la esquina de abajo, del lado de la flor: no tapa el ramo ni el jardín
    const x = p.x < elEscena.clientWidth / 2 ? 16 : elEscena.clientWidth - etiqueta.offsetWidth - 16;
    const y = elEscena.clientHeight - etiqueta.offsetHeight - 16;
    etiqueta.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  const muestra = (grupo, id, si, color) => `<button type="button" class="muestra" data-${grupo}="${id}" aria-pressed="${si}" style="--c:${color}" title="${id}"><span class="solo-lector">${id}</span></button>`;

  // ---------- contenido de cada paso ----------
  const PINTAR = {
    tamano: () => `
      <p class="entrada-texto">El tamaño define cuántas flores principales lleva.</p>
      <div class="opciones dos">${TAMANOS.map((t) => `
        <button type="button" class="opcion" data-tam="${t.id}" aria-pressed="${estado.tam === t.id}">
          <strong>${t.nombre}</strong><span>${t.flores} ${t.flores === 1 ? 'flor' : 'flores'} · ${t.medida} cm</span><em>Armado ${pesos(t.armado)}</em>
        </button>`).join('')}</div>
      <p class="nota">Todos incluyen: ${INCLUYE.charAt(0).toLowerCase() + INCLUYE.slice(1)}</p>`,

    flores: () => {
      if (!estado.tam) return '<p class="entrada-texto">Primero elige el tamaño de tu ramo.</p><button type="button" class="boton" data-paso="tamano">Elegir tamaño</button>';
      const max = TAM[estado.tam].flores;
      return `
      <p class="entrada-texto"><strong>${estado.flores.length} de ${max}</strong> ${completo(estado) ? '· Ya están todas.' : '· Elige y corta.'}</p>
      ${estado.flores.length ? `<ul class="cortadas" aria-label="Flores en tu ramo">${estado.flores.map((f, i) => `<li><button type="button" data-fuera="${i}"><i style="--c:${TINTES[f.color]}"></i>${FLOR[f.id].nombre}<span aria-hidden="true">×</span><span class="solo-lector">Quitar</span></button></li>`).join('')}</ul>` : ''}
      ${estado.flores.some((f) => f.id === 'lirio') ? `<p class="aviso" role="alert">${AVISO_GATOS}</p>` : ''}
      <div class="filtros" role="group" aria-label="Nivel">${NIVELES.map((n) => `<button type="button" data-nivel="${n.id}" aria-pressed="${nivel === n.id}">${n.nombre}</button>`).join('')}</div>
      <ul class="flores-lista" data-carrusel>${FLORES.filter((f) => f.nivel === nivel).map((f) => `
        <li class="flor-carta" data-flor="${f.id}">
          <img src="${u(`img/flor-${f.id}.webp`)}" alt="${f.nombre} de papel" loading="lazy" width="760" height="421">
          <h4>${f.nombre}</h4><p class="precio">${pesos(f.precio)}</p>
          <p>${f.texto}</p>
          <div class="muestras" role="group" aria-label="Color de ${f.nombre}">${f.colores.map((c) => muestra('color', c, c === colorDe[f.id], TINTES[c])).join('')}</div>
          <button type="button" class="boton chico" data-cortar="${f.id}" ${completo(estado) ? 'disabled' : ''}>Cortar ${f.id === 'amapola' ? 'amapola' : f.nombre.toLowerCase()}</button>
        </li>`).join('')}</ul>
      <p class="nota">${NOTA_TEMPORADA}</p>`;
    },

    compania: () => {
      const ids = estado.flores.map((f) => f.id);
      const colores = estado.flores.map((f) => f.color);
      const sug = SUGERENCIAS.filter((s) => s.con(ids, colores));
      return `
      <p class="entrada-texto">Con uno de cada uno se ve lleno. Precio por manojo chico.</p>
      ${sug.length ? `<div class="sugerencias"><span>Del catálogo:</span>${sug.map((s) => `<button type="button" data-mas="${s.sugiere}">${s.texto}</button>`).join('')}</div>` : '<p class="nota">Nube con rosas, craspedia con naranjas y amarillos, lavanda con lilas, olivo con peonías.</p>'}
      ${[['acompanante', 'Acompañantes'], ['follaje', 'Follaje']].map(([tipo, titulo]) => `
        <h4>${titulo}</h4>
        <ul class="compania-lista">${COMPANIA.filter((c) => c.tipo === tipo).map((c) => `
          <li>
            <img src="${u(`img/flor-${c.id}.webp`)}" alt="" loading="lazy" width="520" height="620">
            <div><strong>${c.nombre}</strong><span>${c.texto} · ${pesos(c.precio)}</span></div>
            <div class="contar">
              <button type="button" data-menos="${c.id}" aria-label="Quitar ${c.nombre}" ${estado.compania[c.id] ? '' : 'disabled'}>−</button>
              <output aria-label="Manojos de ${c.nombre}">${estado.compania[c.id] || 0}</output>
              <button type="button" data-mas="${c.id}" aria-label="Agregar ${c.nombre}" ${(estado.compania[c.id] || 0) >= MAX_MANOJOS ? 'disabled' : ''}>+</button>
            </div>
          </li>`).join('')}</ul>`).join('')}`;
    },

    vistelo: () => `
      <h4>Papel</h4>
      <div class="opciones dos">${PAPELES.map((p) => `
        <button type="button" class="opcion con-imagen" data-papel="${p.id}" aria-pressed="${estado.papel.id === p.id}">
          <img src="${u(`img/papel-${p.id}.webp`)}" alt="" loading="lazy" width="480" height="440">
          <strong>${p.nombre}</strong><em>${p.precio ? pesos(p.precio) : 'Incluido'}</em>
        </button>`).join('')}</div>
      ${PAPEL[estado.papel.id].colores ? `<h4>Color</h4><div class="muestras">${COLORES_PAPEL.map((c) => muestra('pcolor', c, estado.papel.color === c, PALETA[c])).join('')}</div>` : ''}
      ${PAPEL[estado.papel.id].patrones ? `<h4>Patrón</h4><div class="patrones">${PATRONES.map((p) => `<button type="button" data-patron="${p.id}" aria-pressed="${estado.papel.patron === p.id}"><i style="background-image:url('${u(`marca/patron-${p.id}.svg`)}')"></i>${p.nombre}</button>`).join('')}</div>` : ''}
      <h4>Listón</h4>
      <div class="opciones tres">${LISTONES.map((l) => `
        <button type="button" class="opcion" data-liston="${l.id}" aria-pressed="${estado.liston.id === l.id}">
          <strong>${l.nombre}</strong><span>${l.texto}</span><em>${l.precio ? pesos(l.precio) : 'Incluido'}</em>
        </button>`).join('')}</div>
      <div class="muestras">${COLORES_LISTON.map((c) => muestra('lcolor', c, estado.liston.color === c, PALETA[c])).join('')}</div>`,

    extras: () => `
      <p class="entrada-texto">Van junto al ramo.</p>
      <div class="opciones dos">${EXTRAS.map((x) => `
        <button type="button" class="opcion" data-extra="${x.id}" aria-pressed="${estado.extras[x.id]}">
          ${icono({ tarjeta: 'tarjeta', florero: 'florero', chocolates: 'favoritos', caja: 'caja' }[x.id])}
          <strong>${x.nombre}</strong><em>${pesos(x.precio)}</em>
        </button>`).join('')}</div>
      ${estado.extras.tarjeta ? '<p class="nota">Escribes el mensaje en el siguiente tramo, con los datos de entrega.</p>' : ''}`,

    nombre: () => `
      <label class="campo">¿Para quién es?
        <input type="text" data-nombre maxlength="24" autocomplete="off" value="${escapar(estado.nombre)}">
      </label>
      <p class="nota">El nombre sale escrito en el acta de nacimiento, que se guarda junto al ramo.</p>
      <button type="button" class="boton suave" data-guardar ${estado.nombre.trim() ? '' : 'disabled'}>Guardar el acta con el ramo</button>`,
  };

  // ---------- acta ----------
  function pintarActa() {
    if (!estado.tam) return;
    const nombre = estado.nombre;
    const comun = [...nombre].findIndex((c, i) => c !== nombrePrevio[i]);
    const desde = comun < 0 ? nombre.length : comun;
    const senas = [...new Set(estado.flores.map((f) => FLOR[f.id].nombre.toLowerCase()))].slice(0, 3).join(', ') || 'Todavía en botón';
    acta.innerHTML = `
      <h3>Acta de nacimiento</h3>
      <svg viewBox="0 0 ${marca.flor.w} ${marca.flor.h}" aria-hidden="true">${marca.flor.capas.map((c) => `<path fill="${PALETA.betabel}" d="${c.d}"/>`).join('')}</svg>
      <dl>
        <div><dt>Nombre</dt><dd class="letras" aria-label="${escapar(nombre)}">${(() => { let i = 0; return nombre.split(' ').map((palabra) => { const h = [...palabra].map((c) => `<span class="${i++ >= desde ? 'nueva' : ''}">${escapar(c)}</span>`).join(''); i++; return `<span class="palabra" aria-hidden="true">${h}</span>`; }).join(' '); })() || '&nbsp;'}</dd></div>
        <div><dt>Hora de corte</dt><dd>${HORA_CORTE}</dd></div>
        <div><dt>Medida</dt><dd>${TAM[estado.tam].medida} cm</dd></div>
        <div><dt>Señas</dt><dd>${senas}</dd></div>
      </dl>`;
    nombrePrevio = nombre;
  }

  // ---------- respaldo sin 3D: el ramo con imágenes del catálogo ----------
  function pintarRespaldo() {
    const r = $('[data-respaldo]', raiz);
    const n = estado.tam ? TAM[estado.tam].flores : 1;
    const p = estado.papel;
    const fondo = p.id === 'estampado' ? `url('${u(`marca/patron-${p.patron}.svg`)}') 0 0 / 96px`
      : p.id === 'panoleta' ? `url('${u('marca/patron-colcha.svg')}') 0 0 / 128px`
        : p.id === 'kraft' ? '#CE9E6A' : p.id === 'seda' ? '#FFFCF5' : PALETA[p.color];
    r.innerHTML = `
      <div class="respaldo-ramo n${n}">
        <ul>${Array.from({ length: n }, (_, i) => {
    const f = estado.flores[i];
    return `<li>${f ? `<img src="${u(`img/flor-${f.id}.webp`)}" alt="${FLOR[f.id].nombre} ${f.color}">` : '<span></span>'}</li>`;
  }).join('')}</ul>
        <div class="cono" style="background:${fondo}"><i style="background:${PALETA[estado.liston.color]}"></i></div>
      </div>
      <p>${Object.entries(estado.compania).map(([id, k]) => `${k} × ${COMP[id].nombre.toLowerCase()}`).join(' · ')}</p>`;
  }

  function pintarTotales() {
    const c = cuenta(estado);
    const conExtras = c.ramo.total + c.extras.reduce((s, x) => s + x.precio, 0);
    $('[data-total]', raiz).textContent = pesos(conExtras);
    $('[data-titulo-total]', raiz).textContent = c.extras.length ? 'Ramo y extras' : 'Tu ramo';
    const lineas = [...c.ramo.lineas, ...c.extras.map((x) => ({ cant: 1, nombre: x.nombre, precio: x.precio }))];
    $('[data-lineas]', raiz).innerHTML = lineas.length
      ? `<ul>${lineas.map((l) => `<li><span>${l.cant}</span>${l.nombre}<em>${l.precio ? pesos(l.precio) : 'incluido'}</em></li>`).join('')}</ul>`
      : '<p>Elige un tamaño para empezar la cuenta.</p>';
    const cont = $('[data-contador]', raiz);
    cont.hidden = !(paso === 'flores' && estado.tam);
    if (estado.tam) cont.textContent = `${estado.flores.length} de ${TAM[estado.tam].flores}`;
  }

  function pintarPaso({ foco = false } = {}) {
    const activo = document.activeElement;
    const marcaFoco = cuerpo.contains(activo) ? [...activo.attributes].find((a) => a.name.startsWith('data-')) : null;
    const dentro = marcaFoco && activo.closest('[data-flor]')?.dataset.flor;
    const scroll = $('[data-carrusel]', cuerpo)?.scrollLeft;
    cuerpo.innerHTML = PINTAR[paso]();
    if (scroll && $('[data-carrusel]', cuerpo)) $('[data-carrusel]', cuerpo).scrollLeft = scroll;
    if (marcaFoco) {
      const sel = `[${marcaFoco.name}="${CSS.escape(marcaFoco.value)}"]`;
      const nodo = (dentro && $(`[data-flor="${dentro}"] ${sel}`, cuerpo)) || $(sel, cuerpo);
      nodo?.focus({ preventScroll: true });
    }
    $$('.pasos button', raiz).forEach((b) => b.setAttribute('aria-current', b.dataset.paso === paso ? 'step' : 'false'));
    $('[data-atras]', raiz).disabled = paso === PASOS[0][0];
    $('[data-sigue]', raiz).textContent = paso === 'nombre' ? '¿Cómo llega?' : 'Siguiente';
    if (paso === 'flores') vigilarCarrusel();
    pintarTotales();
    if (foco) voz(`Paso: ${PASOS.find((p) => p[0] === paso)[1]}`);
  }

  // en celular, la carta centrada del jardín deslizable abre su flor
  function vigilarCarrusel() {
    const car = $('[data-carrusel]', cuerpo);
    if (!car) return;
    car.addEventListener('scroll', () => {
      if (!esMovil()) return;
      const medio = car.getBoundingClientRect().left + car.clientWidth / 2;
      const carta = $$('.flor-carta', car).find((c) => { const r = c.getBoundingClientRect(); return r.left <= medio && r.right >= medio; });
      if (carta) taller()?.apuntar(carta.dataset.flor, 'panel');
    }, { passive: true });
  }

  function sincronizar(opciones = {}) {
    pintarRespaldo();
    pintarActa();
    const t = taller();
    if (!t) return;
    t.ramo.actualizar(estado, { desde: origenNuevo, ...opciones });
    origenNuevo = null;
    t.jardin(paso === 'flores' && !!estado.tam, nivel);
    const vestido = ['vistelo', 'extras', 'nombre'].includes(paso) && !!estado.tam;
    if (vestido && !t.ramo.envuelto) t.ramo.envolver({ rapido: opciones.rapido });
    if (!vestido) t.ramo.desenvolver();
    t.extras(estado, ['extras', 'nombre'].includes(paso));
  }

  function irPaso(p) {
    const antes = paso;
    paso = p;
    acta.hidden = !(paso === 'nombre' && estado.tam);
    etiqueta.hidden = true;
    pintarPaso({ foco: true });
    const viste = paso === 'vistelo' && antes !== 'vistelo' && estado.tam && !taller()?.ramo.envuelto;
    if (viste && motor.ok && !quieto) cubrirPantalla(() => sincronizar());
    else sincronizar();
    const panel = $('.panel', raiz);
    if (panel.getBoundingClientRect().top < 0 && !esMovil()) irA(raiz);
  }

  // una hoja cubre la pantalla y se recoge sobre el ramo
  function cubrirPantalla(despues) {
    const hoja = document.createElement('div');
    hoja.className = 'hoja-total';
    const p = estado.papel;
    hoja.style.background = p.id === 'estampado' ? `url('${u(`marca/patron-${p.patron}.svg`)}') 0 0 / 220px`
      : p.id === 'panoleta' ? `url('${u('marca/patron-colcha.svg')}') 0 0 / 280px`
        : p.id === 'kraft' ? '#CE9E6A' : p.id === 'seda' ? '#FFFCF5' : PALETA[p.color];
    document.body.append(hoja);
    const r = elEscena.getBoundingClientRect();
    gsap.timeline({ onComplete: () => hoja.remove() })
      .fromTo(hoja, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: .7, ease: 'flor' })
      .to(hoja, {
        clipPath: `polygon(${r.left}px ${Math.max(0, r.top)}px, ${r.right}px ${Math.max(0, r.top)}px, ${r.right}px ${Math.min(innerHeight, r.bottom)}px, ${r.left}px ${Math.min(innerHeight, r.bottom)}px)`,
        duration: .6, ease: 'flor',
      }, '+=.15')
      .add(despues)
      .to(hoja, { opacity: 0, duration: .45 });
  }

  // ---------- tijeras ----------
  let corte = null;
  function cortar(id) {
    corte?.progress(1);
    if (!estado.tam || completo(estado)) return;
    const t = taller();
    const origen = t?.origen(id) || null;
    const seguir = () => {
      origenNuevo = origen;
      agregarFlor(estado, id, colorDe[id]);
      voz(`${FLOR[id].nombre} al ramo. ${estado.flores.length} de ${TAM[estado.tam].flores}.`);
      cambio();
    };
    if (!origen || quieto) return seguir();
    const tj = $('[data-tijeras]', raiz);
    const p = t.enPantalla(origen.clone().setY(origen.y - .5));
    elEscena.classList.add('cortando');
    etiqueta.hidden = true;
    tj.hidden = false;
    tj.style.left = `${p.x}px`;
    tj.style.top = `${p.y}px`;
    corte = gsap.timeline({ onComplete: () => { corte = null; tj.hidden = true; elEscena.classList.remove('cortando'); seguir(); } })
      .fromTo(tj, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .25, ease: 'flor' })
      .fromTo($('.hoja-a', tj), { rotation: -22, svgOrigin: '40 40' }, { rotation: 6, duration: .28, ease: 'power3.in' }, .15)
      .fromTo($('.hoja-b', tj), { rotation: 22, svgOrigin: '40 40' }, { rotation: -6, duration: .28, ease: 'power3.in' }, .15)
      .to(tj, { opacity: 0, duration: .15 });
  }

  function cambio() { avisar('ramo'); }

  // ---------- reducir tamaño ----------
  const dialogo = $('[data-quitar]', raiz);
  function elegirTam(id) {
    const sobra = sobrantes(estado, id);
    if (!sobra) { cambiarTamano(estado, id); return cambio(); }
    dialogo.innerHTML = `
      <form method="dialog">
        <h3 id="titulo-quitar">${TAM[id].nombre} lleva ${TAM[id].flores}</h3>
        <p>Elige ${sobra} ${sobra === 1 ? 'flor que se quita' : 'flores que se quitan'}.</p>
        <ul>${estado.flores.map((f, i) => `<li><label><input type="checkbox" value="${i}"> <i style="--c:${TINTES[f.color]}"></i>${FLOR[f.id].nombre} ${f.color}</label></li>`).join('')}</ul>
        <div class="pie-botones"><button value="no" class="boton linea chico">Dejarlo como está</button><button value="si" class="boton chico" data-confirmar disabled>Quitar</button></div>
      </form>`;
    const cajas = $$('input', dialogo);
    dialogo.onchange = () => {
      const n = cajas.filter((c) => c.checked).length;
      cajas.forEach((c) => { c.disabled = !c.checked && n >= sobra; });
      $('[data-confirmar]', dialogo).disabled = n !== sobra;
    };
    dialogo.onclose = () => {
      if (dialogo.returnValue !== 'si') return;
      cambiarTamano(estado, id, cajas.filter((c) => c.checked).map((c) => Number(c.value)));
      cambio();
    };
    dialogo.returnValue = '';
    dialogo.showModal();
  }

  // ---------- eventos ----------
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled || dialogo.contains(b)) return;
    const d = b.dataset;
    if (d.paso) return irPaso(d.paso);
    if ('atras' in d) return irPaso(PASOS[PASOS.findIndex((p) => p[0] === paso) - 1][0]);
    if ('sigue' in d) {
      const i = PASOS.findIndex((p) => p[0] === paso);
      if (i < PASOS.length - 1) return irPaso(PASOS[i + 1][0]);
      return irA($('#entrega'));
    }
    if (d.tam) return elegirTam(d.tam);
    if (d.nivel) { nivel = d.nivel; pintarPaso(); return taller()?.jardin(true, nivel); }
    if (d.cortar) return cortar(d.cortar);
    if (d.color || d.etiqueta) {
      const id = d.color ? b.closest('[data-flor]').dataset.flor : apuntadaId();
      if (!id) return;
      colorDe[id] = d.color || d.etiqueta;
      taller()?.color(id, colorDe[id]);
      taller()?.apuntar(id, 'panel');
      apuntada = null;
      return pintarPaso();
    }
    if (d.fuera) { quitarFlor(estado, Number(d.fuera)); return cambio(); }
    if (d.mas) { manojos(estado, d.mas, 1); return cambio(); }
    if (d.menos) { manojos(estado, d.menos, -1); return cambio(); }
    if (d.papel || d.pcolor || d.patron || d.liston || d.lcolor) {
      if (d.papel) estado.papel.id = d.papel;
      if (d.pcolor) estado.papel.color = d.pcolor;
      if (d.patron) estado.papel.patron = d.patron;
      if (d.liston) estado.liston.id = d.liston;
      if (d.lcolor) estado.liston.color = d.lcolor;
      cambio();
      return taller()?.ramo.revestir();
    }
    if (d.extra) { estado.extras[d.extra] = !estado.extras[d.extra]; return cambio(); }
    if ('guardar' in d) {
      voz('Acta guardada junto al ramo.');
      b.textContent = 'Acta guardada';
      if (!quieto) gsap.timeline().to(acta, { x: -elEscena.clientWidth * .3, scale: .5, rotation: -4, duration: .9, ease: 'flor' });
    }
  });
  const apuntadaId = () => FLORES.find((f) => apuntada?.startsWith(f.id))?.id;

  cuerpo.addEventListener('pointerover', (e) => {
    const c = e.target.closest('[data-flor]');
    if (c && e.pointerType === 'mouse') taller()?.apuntar(c.dataset.flor);
  });
  cuerpo.addEventListener('focusin', (e) => {
    const c = e.target.closest('[data-flor]');
    if (c) taller()?.apuntar(c.dataset.flor);
  });
  cuerpo.addEventListener('input', (e) => {
    if (!e.target.matches('[data-nombre]')) return;
    estado.nombre = e.target.value;
    gsap.set(acta, { clearProps: 'transform' });
    pintarActa();
    const g = $('[data-guardar]', cuerpo);
    g.disabled = !estado.nombre.trim();
    g.textContent = 'Guardar el acta con el ramo';
    avisar('nombre');
  });

  alCambiar((que) => {
    if (que === 'nombre') return;
    pintarPaso();
    acta.hidden = !(paso === 'nombre' && estado.tam);
    sincronizar();
  });

  pintarPaso();
  pintarRespaldo();
  return { irPaso, preparar: () => { escena.preparar(); } };
}
