// Los 12 ramos como páginas pop-up, sucursales con su mapa de papel.
import { RAMOS, NIVELES, TAMANOS, SUCURSALES, HORARIO, NOTA_TEMPORADA, INCLUYE, AVISO_GATOS } from '../datos.js';
import { TAM, pesos, desgloseRamo, cargarRamo, estadoInicial } from '../logica.js';
import { $, $$, u, revelar, avisar, quieto } from '../comun.js';

const PRECIOS = [
  ['todos', 'Cualquier precio', () => true],
  ['bajo', 'Hasta $400', (p) => p <= 400],
  ['medio', '$401 a $700', (p) => p > 400 && p <= 700],
  ['alto', 'Más de $700', (p) => p > 700],
];

export function iniciarRamos(estado, { irA, armador }) {
  const raiz = $('#ramos');
  const filtro = { nivel: 'todos', tam: 'todos', precio: 'todos' };
  const lista = RAMOS.map((r) => ({ ...r, ...desgloseRamo(cargarRamo(estadoInicial(), r.id)) }));
  const grupo = (clave, titulo, opciones) => `
    <label class="campo">${titulo}<select data-filtro="${clave}">${opciones.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>`;
  raiz.innerHTML = `
    <div class="contenido">
      <h2 data-entra>Los ramos</h2>
      <p class="entrada-texto" data-entra>Doce ramos ya armados, con sus cuentas a la vista.</p>
      <div class="ramos-filtros" data-entra>
        ${grupo('nivel', 'Nivel', [['todos', 'Todos'], ...NIVELES.map((n) => [n.id, n.nombre])])}
        ${grupo('tam', 'Tamaño', [['todos', 'Todos'], ...TAMANOS.map((t) => [t.id, t.nombre])])}
        ${grupo('precio', 'Precio', PRECIOS.map(([v, n]) => [v, n]))}
      </div>
      <p class="solo-lector" aria-live="polite" data-cuantos></p>
      <p data-vacio hidden>Con esos tres filtros no hay ramo. Cambia uno.</p>
      <div class="ramos-rejilla">
        ${lista.map((r) => `
        <article class="pagina" data-id="${r.id}">
          <div class="pagina-hoja">
            <img src="${u(`img/ramo-${r.id}.webp`)}" alt="Ramo ${r.nombre} de flores de papel" loading="lazy" width="1000" height="1160">
            <div class="pagina-texto">
              <h3>${r.nombre}<span>${pesos(r.total)}</span></h3>
              <p class="tam">${TAM[r.tam].nombre} · ${TAM[r.tam].flores} ${TAM[r.tam].flores === 1 ? 'flor' : 'flores'}</p>
              <p>${r.texto}</p>
              <ul class="lineas">${r.lineas.map((l) => `<li><span>${l.cant}</span>${l.nombre}<em>${l.precio ? pesos(l.precio) : 'incluido'}</em></li>`).join('')}</ul>
              <div class="pie-botones">
                <button type="button" class="boton chico" data-pedir="${r.id}">Pedir</button>
                <button type="button" class="boton linea chico" data-tuyo="${r.id}">Hazlo tuyo</button>
              </div>
            </div>
          </div>
        </article>`).join('')}
      </div>
      <p class="nota">Todos incluyen: ${INCLUYE.charAt(0).toLowerCase() + INCLUYE.slice(1)} ${NOTA_TEMPORADA}</p>
    </div>`;

  const paginas = $$('.pagina', raiz);
  const abrir = new IntersectionObserver((es) => {
    let i = 0;
    for (const e of es) {
      if (!e.isIntersecting) continue;
      e.target.style.setProperty('--retraso', `${i++ * 110}ms`);
      e.target.classList.add('abierta');
      abrir.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -5% 0px' });
  paginas.forEach((p) => (quieto ? p.classList.add('abierta') : abrir.observe(p)));

  raiz.addEventListener('change', (e) => {
    const clave = e.target.dataset.filtro;
    if (!clave) return;
    filtro[clave] = e.target.value;
    const dentro = PRECIOS.find((p) => p[0] === filtro.precio)[2];
    let n = 0;
    paginas.forEach((p) => {
      const r = lista.find((x) => x.id === p.dataset.id);
      const si = (filtro.nivel === 'todos' || r.nivel === filtro.nivel) && (filtro.tam === 'todos' || r.tam === filtro.tam) && dentro(r.total);
      p.hidden = !si;
      if (si) n++;
    });
    $('[data-vacio]', raiz).hidden = !!n;
    $('[data-cuantos]', raiz).textContent = `${n} ramos`;
  });

  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    const id = b?.dataset.pedir || b?.dataset.tuyo;
    if (!id) return;
    cargarRamo(estado, id);
    avisar('ramo');
    if (b.dataset.tuyo) {
      armador.irPaso('flores');
      irA($('#armador'));
    } else {
      irA($('#entrega'));
    }
  });
  revelar(raiz);
}

export function iniciarSucursales(estado) {
  const raiz = $('#sucursales');
  const casa = (x, y, color) => `<g transform="translate(${x} ${y})"><rect x="3" y="5" width="34" height="30" fill="#000" opacity=".12"/><rect width="34" height="30" fill="${color}"/><path d="M-3 0 17-18 37 0Z" fill="#7C1338"/></g>`;
  const arbol = (x, y, r) => `<g><circle cx="${x + 5}" cy="${y + 7}" r="${r}" fill="#000" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="#0F3D2E"/></g>`;
  const pin = (x, y, n) => `
    <g transform="translate(${x} ${y})"><path d="M5 9c0 0-30-30-30-48a30 30 0 1 1 60 0C35-21 5 9 5 9Z" fill="#000" opacity=".18"/>
    <path d="M0 0C0 0-30-30-30-48a30 30 0 1 1 60 0C30-30 0 0 0 0Z" fill="#7C1338"/><text y="-40" text-anchor="middle" font-family="Chonburi" font-size="26" fill="#FFF8EC">${n}</text></g>`;
  raiz.innerHTML = `
    <div class="contenido">
      <h2 data-entra>Sucursales</h2>
      <p class="entrada-texto" data-entra>${HORARIO}.</p>
      <div class="sucursales-rejilla">
        <figure class="mapa" data-entra>
          <svg viewBox="0 0 640 440" role="img" aria-label="Mapa ilustrado y ficticio con las dos sucursales">
            <rect width="640" height="440" fill="#BDE5D5"/>
            <g stroke="#FFF8EC" stroke-width="26" fill="none" stroke-linecap="round"><path d="M-20 130C160 90 300 190 660 120"/><path d="M-20 330C180 360 380 260 660 330"/><path d="M180-20C150 140 260 300 210 460"/><path d="M470-20C500 160 400 300 460 460"/></g>
            <path d="M300 200c60-30 110 0 90 45s-90 55-120 15 0-45 30-60Z" fill="#FBE5A0"/>
            ${arbol(330, 235, 20)}${arbol(362, 220, 15)}${arbol(80, 230, 24)}${arbol(112, 252, 17)}${arbol(560, 220, 22)}${arbol(590, 402, 18)}${arbol(52, 52, 20)}${arbol(320, 60, 16)}
            ${casa(70, 380, '#F7A6C3')}${casa(280, 380, '#FFF8EC')}${casa(540, 46, '#F7A6C3')}${casa(250, 80, '#FBE5A0')}${casa(520, 380, '#FBE5A0')}${casa(70, 150, '#FFF8EC')}
            ${pin(150, 118, 1)}${pin(470, 300, 2)}
          </svg>
          <figcaption>Mapa ilustrado. Las direcciones no existen.</figcaption>
        </figure>
        <ul class="sucursales-lista">
          ${SUCURSALES.map((s, i) => `
          <li class="tarjeta" data-entra>
            <span class="num" aria-hidden="true">${i + 1}</span>
            <h3>${s.nombre}</h3>
            <address>${s.calle}<br>${s.cp}</address>
            <p class="ficticia">Dirección ficticia</p>
          </li>`).join('')}
        </ul>
      </div>
    </div>`;
  revelar(raiz);
}

export { AVISO_GATOS };
