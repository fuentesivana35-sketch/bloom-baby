// ¿Cómo llega?, resumen, pago simulado y barra del pedido.
import marca from '../marca.json';
import { ENVIO, SUCURSALES, BLOQUES, PALETA, HORARIO, AVISO_GATOS } from '../datos.js';
import { TAM, FLOR, pesos, cuenta, completo, ahoraLocal, bloquesDisponibles, primeraFecha, textoFecha, textoBloque, validarEntrega } from '../logica.js';
import { $, $$, u, escapar, icono, avisar, alCambiar, gsap, quieto } from '../comun.js';
import { etapa, motor } from '../tres/motor.js';
import { crearViaje } from '../escenas/viaje.js';

export const logoSVG = (k, color, clase = '') => {
  const l = marca.logos[k];
  return `<svg class="${clase}" viewBox="${l.caja.join(' ')}" role="img" aria-label="Bloom Baby"><path fill="${color}" fill-rule="evenodd" d="${l.d}"/></svg>`;
};

function fachada() {
  const flor = (n, x, y, s) => `<img src="${u(`marca/camada-${n}.svg`)}" alt="" style="left:${x}%;top:${y}%;width:${s}%">`;
  const maceta = (x, color, punto) => `
    <div class="pop maceta" style="left:${x}%">
      ${flor('rama', 0, 0, 34)}${flor('rama', 66, 4, 34)}${flor('pepa', 4, 18, 54)}${flor('nona', 46, 14, 46)}${flor('nena', 30, 32, 50)}
      <div style="background:${color}"><svg viewBox="0 0 ${marca.flor.w} ${marca.flor.h}">${marca.flor.capas.map((c) => `<path fill="${punto}" d="${c.d}"/>`).join('')}</svg></div>
    </div>`;
  return `
    <div class="fachada" role="img" aria-label="Fachada de la florería: muro rosa, letrero verde y toldo ondulado">
      <div class="pop muro">
        <div class="vitrina">${['tito', 'chiqui', 'tito', 'rama', 'tito'].map((n) => `<img src="${u(`marca/camada-${n}.svg`)}" alt="">`).join('')}</div>
        <div class="puerta"><img src="${u('marca/sello.svg')}" alt=""></div>
      </div>
      <div class="pop letrero">${logoSVG('h', PALETA.cachete)}</div>
      <div class="pop toldo">${Array.from({ length: 14 }, (_, i) => `<i class="${i % 2 ? 'b' : 'a'}"></i>`).join('')}</div>
      <div class="pop mostrador"></div>
      ${maceta(1, PALETA.tallo, PALETA.cachete)}${maceta(79, PALETA.polen, PALETA.betabel)}
    </div>`;
}

// la puerta donde llega la sorpresa, armada como página desplegable
function puerta() {
  return `
    <div class="umbral" role="img" aria-label="La puerta de la casa, con su escalón y dos macetas">
      <div class="pop marco"><div class="hoja-puerta"><i></i><i></i><b></b></div></div>
      <div class="pop farol izq"></div><div class="pop farol der"></div>
      <div class="pop planta izq"><img src="${u('marca/camada-rama.svg')}" alt=""><img src="${u('marca/camada-nena.svg')}" alt=""><span></span></div>
      <div class="pop planta der"><img src="${u('marca/camada-rama.svg')}" alt=""><img src="${u('marca/camada-nona.svg')}" alt=""><span></span></div>
      <div class="escalon"></div>
    </div>`;
}

function ciudad() {
  const casas = [['#F7A6C3', 120], ['#BDE5D5', 170], ['#7C1338', 135], ['#FFF8EC', 195], ['#BDE5D5', 125], ['#F7A6C3', 160]];
  return `
    <div class="ciudad" aria-hidden="true">
      <div class="calle">
        ${casas.map(([c, h], i) => `<div class="casa" style="--c:${c};--h:${h}px;left:${i * 15}%">${'<i></i>'.repeat(4)}<b></b></div>`).join('')}
        <div class="casa destino" style="--c:#F7A6C3;--h:210px;left:88%"><b></b></div>
      </div>
      <img class="bici" src="${u('marca/icono-entrega.svg')}" alt="">
    </div>`;
}

export function iniciarEntrega(estado, { irA }) {
  const raiz = $('#entrega');
  const t = estado.entrega;
  raiz.innerHTML = `
    <div class="contenido">
      <h2 data-entra>¿Cómo llega?</h2>
      <div class="caminos" data-entra>
        <button type="button" class="camino" data-tipo="envio" aria-pressed="false">
          ${icono('entrega')}<strong>Envíalo de sorpresa</strong><span>En ${ENVIO.ciudad}, ${pesos(ENVIO.precio)}</span>
        </button>
        <button type="button" class="camino" data-tipo="recoger" aria-pressed="false">
          ${icono('tienda')}<strong>Pasa por él</strong><span>Recoger es gratis</span>
        </button>
      </div>
      <div class="entrega-cuerpo" data-abierto hidden>
        <div class="viaje">
          <div class="viaje-fondo" data-fondo></div>
          <div class="viaje-escena" data-escena></div>
          <div class="viaje-ciudad" data-ciudad hidden></div>
          <p class="viaje-letrero" data-letrero aria-live="polite"></p>
          <button type="button" class="boton chico suave" data-repetir>Ver otra vez</button>
        </div>

        <form class="forma" data-forma="envio" novalidate>
          <p class="nota">Envío en ${ENVIO.ciudad}. El precio no va en el paquete. Si nadie abre, te llamamos a ti.</p>
          <label class="campo">¿Quién lo recibe?<input data-campo="recibe" autocomplete="off"></label><p class="error" data-error="recibe"></p>
          <label class="campo">Dirección<input data-campo="direccion" autocomplete="off"></label><p class="error" data-error="direccion"></p>
          <div data-cuando></div>
          <label class="campo">Tu teléfono<input data-campo="telefono" type="tel" inputmode="tel" autocomplete="off"></label><p class="error" data-error="telefono"></p>
          <div data-tarjeta></div>
        </form>

        <form class="forma" data-forma="recoger" novalidate>
          <fieldset class="sucursales-elegir"><legend>Elige sucursal</legend>
            ${SUCURSALES.map((s) => `<label class="radio"><input type="radio" name="sucursal" value="${s.id}" ${t.sucursal === s.id ? 'checked' : ''}><span><strong>${s.nombre}</strong>${s.calle}<br>${s.cp}<br><em>Dirección ficticia</em></span></label>`).join('')}
          </fieldset>
          <p class="nota">${HORARIO}. Recoger es gratis.</p>
          <div data-cuando></div>
          <div data-tarjeta></div>
        </form>
        <button type="button" class="boton" data-revisar>Revisar mi pedido</button>
      </div>
    </div>`;

  const elEscena = $('[data-escena]', raiz);
  const elCiudad = $('[data-ciudad]', raiz);
  const fondo = $('[data-fondo]', raiz);
  const letrero = $('[data-letrero]', raiz);
  const escena = etapa(elEscena, () => {
    const v = crearViaje(estado);
    queueMicrotask(() => animar());
    return v;
  });
  let tl = null;

  // ---------- animaciones ----------
  function animar() {
    if (!t.tipo) return;
    tl?.kill();
    elCiudad.hidden = true;
    elCiudad.innerHTML = '';
    const v = motor.ok ? escena.obj : null;
    if (t.tipo === 'recoger') {
      fondo.innerHTML = fachada();
      letrero.textContent = 'Listo. Aquí te espera.';
      v?.mostrador();
      if (!quieto) {
        tl = gsap.timeline()
          .fromTo($$('.pop', fondo), { rotationX: -92, transformPerspective: 900, transformOrigin: '50% 100%' }, { rotationX: 0, duration: 1.1, ease: 'flor', stagger: .11 })
          .fromTo([elEscena, letrero], { opacity: 0 }, { opacity: 1, duration: .6 });
      }
      return;
    }
    fondo.innerHTML = v ? '' : `<img src="${u(estado.extras.caja ? 'img/escena-caja.webp' : 'img/ramo-pepa.webp')}" alt="${estado.extras.caja ? 'La Caja sorpresa abierta con flores' : 'Un ramo en su papel y listón'}">`;
    letrero.textContent = estado.extras.caja ? 'El ramo va en su Caja sorpresa.' : 'Viaja en su papel y listón.';
    if (!v) return;
    if (quieto) { v.reposo(); return; }
    tl = gsap.timeline()
      .add(v.empacar())
      .add(() => {
        elCiudad.innerHTML = ciudad();
        elCiudad.hidden = false;
        letrero.textContent = 'Va en camino.';
        const ancho = elCiudad.clientWidth;
        gsap.timeline()
          .fromTo($$('.casa', elCiudad), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .9, ease: 'flor', stagger: .28 })
          .fromTo($('.bici', elCiudad), { x: -90 }, { x: ancho * .82, duration: 3.1, ease: 'power1.inOut' }, 0);
      }, '+=.3')
      .add(() => {
        elCiudad.hidden = true;
        letrero.textContent = 'Llegó a la puerta.';
        fondo.innerHTML = puerta();
        gsap.fromTo($$('.pop', fondo), { rotationX: -92, transformPerspective: 900, transformOrigin: '50% 100%' }, { rotationX: 0, duration: .9, ease: 'flor', stagger: .08 });
        v.entregar();
      }, '+=3.5');
  }

  // ---------- día, hora y tarjeta ----------
  function pintarCuando() {
    const ahora = ahoraLocal();
    const min = primeraFecha(ahora);
    if (t.fecha && t.fecha < min) { t.fecha = ''; t.bloque = null; }
    const libres = new Set(bloquesDisponibles(t.fecha, ahora).map((b) => b.i));
    if (t.bloque !== null && !libres.has(t.bloque)) t.bloque = null;
    for (const forma of $$('.forma', raiz)) {
      const tipo = forma.dataset.forma;
      $('[data-cuando]', forma).innerHTML = `
        <label class="campo">¿Qué día?<input type="date" data-campo="fecha" min="${min}" value="${t.fecha}"></label><p class="error" data-error="fecha"></p>
        <fieldset class="bloques"><legend>¿En qué horario?</legend>${BLOQUES.map((b, i) => `<label><input type="radio" name="bloque-${tipo}" value="${i}" ${t.bloque === i ? 'checked' : ''} ${t.fecha && !libres.has(i) ? 'disabled' : ''}><span>${b[0]} a ${b[1]} h</span></label>`).join('')}</fieldset><p class="error" data-error="bloque"></p>`;
    }
  }

  function pintarTarjeta() {
    for (const forma of $$('.forma', raiz)) {
      $('[data-tarjeta]', forma).innerHTML = `
        <label class="casilla"><input type="checkbox" data-poner ${estado.extras.tarjeta ? 'checked' : ''}> <span>Agregar tarjeta escrita a mano, +$25</span></label>
        ${estado.extras.tarjeta ? `
          <label class="campo">Mensaje<textarea data-campo="mensaje" maxlength="180">${escapar(t.mensaje)}</textarea></label>
          <label class="campo">Firma<input data-campo="firma" autocomplete="off" value="${escapar(t.firma)}" ${t.anonimo ? 'disabled' : ''}></label>
          <label class="casilla"><input type="checkbox" data-anonimo ${t.anonimo ? 'checked' : ''}> <span>Firmar «De parte de alguien que te quiere»</span></label>
          <p class="error" data-error="firma"></p>` : ''}`;
    }
  }

  function elegir(tipo) {
    t.tipo = tipo;
    $$('.camino', raiz).forEach((c) => c.setAttribute('aria-pressed', c.dataset.tipo === tipo));
    $('[data-abierto]', raiz).hidden = false;
    $$('.forma', raiz).forEach((f) => { f.hidden = f.dataset.forma !== tipo; });
    raiz.classList.toggle('es-recoger', tipo === 'recoger');
    pintarCuando();
    // los datos de texto se conservan al cambiar de camino
    $$('.forma:not([hidden]) [data-campo]', raiz).forEach((el) => { if (el.dataset.campo in t && el.type !== 'date') el.value = t[el.dataset.campo]; });
    avisar('entrega');
    escena.preparar();
    requestAnimationFrame(animar);
    if (!quieto) gsap.fromTo('.entrega-cuerpo', { rotationX: -12, y: 28, opacity: 0, transformPerspective: 1200, transformOrigin: '50% 0' }, { rotationX: 0, y: 0, opacity: 1, duration: .6, ease: 'flor', clearProps: 'all' });
  }

  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.tipo) return elegir(b.dataset.tipo);
    if ('repetir' in b.dataset) return animar();
    if ('revisar' in b.dataset) {
      const err = mostrarErrores();
      const primero = Object.keys(err)[0];
      if (primero) {
        const campo = $(`.forma:not([hidden]) [data-campo="${primero}"], .forma:not([hidden]) [name="bloque-${t.tipo}"]:not(:disabled)`, raiz);
        return campo?.focus();
      }
      irA($('#pedido'));
    }
  });

  function mostrarErrores() {
    const err = validarEntrega(estado);
    $$('.forma [data-error]', raiz).forEach((p) => {
      p.textContent = p.closest('.forma').hidden ? '' : err[p.dataset.error] || '';
    });
    return err;
  }

  raiz.addEventListener('input', (e) => {
    const el = e.target;
    const campo = el.dataset.campo;
    if (campo && campo !== 'fecha') {
      t[campo] = el.value;
      const aviso = $(`[data-error="${campo}"]`, el.closest('form'));
      if (aviso) aviso.textContent = '';
    }
  });
  raiz.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.campo === 'fecha') { t.fecha = el.value; pintarCuando(); avisar('entrega'); }
    else if (el.name?.startsWith('bloque')) { t.bloque = Number(el.value); pintarCuando(); $$(`[name="${el.name}"]`, raiz)[t.bloque]?.focus({ preventScroll: true }); avisar('entrega'); }
    else if (el.name === 'sucursal') { t.sucursal = el.value; avisar('entrega'); }
    else if ('poner' in el.dataset) { estado.extras.tarjeta = el.checked; avisar('ramo'); }
    else if ('anonimo' in el.dataset) { t.anonimo = el.checked; pintarTarjeta(); avisar('entrega'); }
    else if (el.dataset.campo) avisar('entrega');
  });
  $$('.forma', raiz).forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

  let firmaExtras = '';
  alCambiar(() => {
    const firma = JSON.stringify([estado.extras, estado.flores, estado.papel, estado.liston, estado.tam, estado.compania]);
    if (firma === firmaExtras) return;
    firmaExtras = firma;
    pintarTarjeta();
    if (motor.ok && escena.obj && t.tipo) { tl?.kill(); elCiudad.hidden = true; if (t.tipo === 'envio') fondo.innerHTML = ''; t.tipo === 'recoger' ? escena.obj.mostrador() : escena.obj.reposo(); }
  });
  pintarCuando();
  pintarTarjeta();

  iniciarResumen(estado, { irA, elegir });
}

// ---------- resumen, pago simulado y barra ----------
function iniciarResumen(estado, { irA }) {
  const raiz = $('#pedido');
  const t = estado.entrega;
  raiz.innerHTML = `
    <div class="contenido angosto">
      <h2 data-entra>Tu pedido</h2>
      <div class="tarjeta resumen" data-resumen></div>
      <p class="aviso">El pago es una simulación. No se cobra nada y no se envían ni guardan tus datos.</p>
      <fieldset class="pago"><legend>Pago de prueba</legend>
        <label class="campo">Número de tarjeta de prueba<input value="4242 4242 4242 4242" readonly></label>
        <p class="nota">Datos de ejemplo que no se pueden cambiar: aquí no escribas una tarjeta real.</p>
      </fieldset>
      <button type="button" class="boton" data-confirmar>Confirmar pedido simulado</button>
      <ul class="faltan" data-faltan aria-live="polite"></ul>
      <div class="confirmacion tarjeta" data-ok hidden tabindex="-1"></div>
    </div>`;
  const barra = $('#barra');

  const cuando = () => (t.fecha && t.bloque !== null ? `${textoFecha(t.fecha)}, ${textoBloque(t.bloque)}` : 'Por elegir');
  const como = () => (t.tipo === 'envio' ? 'Envío de sorpresa' : t.tipo === 'recoger' ? SUCURSALES.find((s) => s.id === t.sucursal).nombre : 'Por elegir');

  function pintar() {
    const c = cuenta(estado);
    const hay = !!estado.tam;
    barra.hidden = !hay;
    document.body.classList.toggle('con-barra', hay);
    if (hay) {
      barra.innerHTML = `
        <dl>
          <div><dt>Ramo ${TAM[estado.tam].nombre}</dt><dd>${pesos(c.ramo.total)}</dd></div>
          <div class="ancho"><dt>Entrega</dt><dd>${t.tipo === 'envio' ? 'Envío' : t.tipo === 'recoger' ? 'Recoger' : 'Por elegir'}</dd></div>
          <div class="ancho"><dt>Fecha</dt><dd>${t.fecha && t.bloque !== null ? `${t.fecha.slice(8)}/${t.fecha.slice(5, 7)} ${BLOQUES[t.bloque][0]} h` : 'Por elegir'}</dd></div>
          <div><dt>Total</dt><dd data-barra-total>${pesos(c.total)}</dd></div>
        </dl>
        <button type="button" class="boton claro chico" data-barra>Ver pedido</button>`;
    }
    $('[data-resumen]', raiz).innerHTML = !hay ? '<p>Todavía no hay ramo. <a href="#armador">Arma el tuyo</a> o <a href="#ramos">elige uno hecho</a>.</p>' : `
      <h3>Ramo ${TAM[estado.tam].nombre}${estado.nombre ? ` para ${escapar(estado.nombre)}` : ''}</h3>
      <ul class="lineas">${c.ramo.lineas.map((l) => `<li><span>${l.cant}</span>${l.nombre}<em>${l.precio ? pesos(l.precio) : 'incluido'}</em></li>`).join('')}
        <li class="sub"><span></span>Ramo<em>${pesos(c.ramo.total)}</em></li>
        ${c.extras.map((x) => `<li><span>1</span>${x.nombre}<em>${pesos(x.precio)}</em></li>`).join('')}
        ${c.envio ? `<li><span>1</span>Envío en ${ENVIO.ciudad}<em>${pesos(c.envio)}</em></li>` : ''}
        <li class="total"><span></span>Total<em>${pesos(c.total)}</em></li>
      </ul>
      <dl class="datos"><div><dt>Entrega</dt><dd>${como()}</dd></div><div><dt>Fecha</dt><dd>${cuando()}</dd></div></dl>
      ${estado.flores.some((f) => f.id === 'lirio') ? `<p class="aviso">${AVISO_GATOS}</p>` : ''}
      ${t.tipo === 'envio' ? '<p class="nota">El precio no va en el paquete. Si nadie abre, te llamamos a ti.</p>' : ''}`;
  }

  function faltantes() {
    const f = [];
    if (!estado.tam) f.push(['#armador', 'Elige el tamaño de tu ramo.']);
    else if (!completo(estado)) f.push(['#armador', `Faltan ${TAM[estado.tam].flores - estado.flores.length} flores para tu ${TAM[estado.tam].nombre}.`]);
    for (const m of Object.values(validarEntrega(estado))) f.push(['#entrega', m]);
    return f;
  }

  raiz.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a) { e.preventDefault(); return irA($(a.getAttribute('href'))); }
    if (!e.target.closest('[data-confirmar]')) return;
    const f = faltantes();
    $('[data-faltan]', raiz).innerHTML = f.map(([h, m]) => `<li class="error"><a href="${h}">${m}</a></li>`).join('');
    const ok = $('[data-ok]', raiz);
    ok.hidden = !!f.length;
    if (f.length) return;
    ok.innerHTML = `
      <h3>Listo. ${t.tipo === 'envio' ? 'Ya quedó tu sorpresa.' : 'Aquí te espera.'}</h3>
      <p>${como()}, ${cuando()}. Total ${pesos(cuenta(estado).total)}.</p>
      <p><strong>Fue una simulación:</strong> no se cobró nada, no se hizo ningún pedido y tus datos no salieron de esta página.</p>`;
    if (!quieto) gsap.fromTo(ok, { rotationX: 80, transformPerspective: 900, transformOrigin: '50% 0' }, { rotationX: 0, duration: 1.2, ease: 'flor' });
    ok.focus();
  });
  barra.addEventListener('click', (e) => { if (e.target.closest('[data-barra]')) irA($('#pedido')); });

  alCambiar(() => { pintar(); $('[data-ok]', raiz).hidden = true; $('[data-faltan]', raiz).innerHTML = ''; });
  pintar();
}

export { FLOR };
