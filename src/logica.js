// Cálculo de precios, estado del pedido y fechas. Sin DOM: se prueba con `npm test`.
import {
  TAMANOS, FLORES, COMPANIA, PAPELES, LISTONES, EXTRAS, RAMOS, ENVIO, BLOQUES, MAX_MANOJOS, ZONA_HORARIA,
} from './datos.js';

const por = (lista) => Object.fromEntries(lista.map((x) => [x.id, x]));
export const TAM = por(TAMANOS);
export const FLOR = por(FLORES);
export const COMP = por(COMPANIA);
export const PAPEL = por(PAPELES);
export const LISTON = por(LISTONES);
export const EXTRA = por(EXTRAS);
export const RAMO = por(RAMOS);

export const pesos = (n) => '$' + n.toLocaleString('en-US');

export function estadoInicial() {
  return {
    tam: null,
    flores: [], // [{ id, color }] en el orden en que se cortaron
    compania: {}, // { id: manojos }
    papel: { id: 'kraft', color: 'cachete', patron: 'colcha' },
    liston: { id: 'algodon', color: 'betabel' },
    extras: { tarjeta: false, florero: false, chocolates: false, caja: false },
    nombre: '',
    entrega: {
      tipo: null, fecha: '', bloque: null, sucursal: 'jardin',
      recibe: '', direccion: '', telefono: '', mensaje: '', firma: '', anonimo: false,
    },
  };
}

export function agregarFlor(e, id, color) {
  if (!e.tam || e.flores.length >= TAM[e.tam].flores) return false;
  e.flores.push({ id, color: color || FLOR[id].colores[0] });
  return true;
}

export const quitarFlor = (e, i) => e.flores.splice(i, 1);

// Devuelve cuántas flores sobran; si sobran, no cambia nada hasta que se elija cuáles quitar.
export function sobrantes(e, tam) {
  return Math.max(0, e.flores.length - TAM[tam].flores);
}
export function cambiarTamano(e, tam, quitar = []) {
  if (sobrantes(e, tam) > quitar.length) return false;
  const fuera = new Set(quitar.slice(0, sobrantes(e, tam)));
  e.flores = e.flores.filter((_, i) => !fuera.has(i));
  e.tam = tam;
  return true;
}

export function manojos(e, id, delta) {
  const n = Math.min(MAX_MANOJOS, Math.max(0, (e.compania[id] || 0) + delta));
  if (n) e.compania[id] = n;
  else delete e.compania[id];
  return n;
}

export const completo = (e) => !!e.tam && e.flores.length === TAM[e.tam].flores;

export function desgloseRamo(e) {
  const lineas = [];
  const cuenta = new Map();
  for (const fl of e.flores) cuenta.set(fl.id, (cuenta.get(fl.id) || 0) + 1);
  for (const [id, n] of cuenta) lineas.push({ cant: n, nombre: FLOR[id].nombre, precio: n * FLOR[id].precio });
  for (const [id, n] of Object.entries(e.compania)) lineas.push({ cant: n, nombre: COMP[id].nombre, precio: n * COMP[id].precio });
  if (e.tam) {
    lineas.push({ cant: 1, nombre: PAPEL[e.papel.id].linea, precio: PAPEL[e.papel.id].precio });
    if (e.liston.id !== 'algodon') lineas.push({ cant: 1, nombre: 'Listón de ' + LISTON[e.liston.id].nombre.toLowerCase(), precio: LISTON[e.liston.id].precio });
    lineas.push({ cant: 1, nombre: 'Armado ' + TAM[e.tam].nombre, precio: TAM[e.tam].armado });
  }
  return { lineas, total: lineas.reduce((s, l) => s + l.precio, 0) };
}

export function cuenta(e) {
  const ramo = desgloseRamo(e);
  const extras = EXTRAS.filter((x) => e.extras[x.id]);
  const envio = e.entrega.tipo === 'envio' ? ENVIO.precio : 0;
  return {
    ramo, extras, envio,
    total: ramo.total + extras.reduce((s, x) => s + x.precio, 0) + envio,
  };
}

export function cargarRamo(e, id) {
  const r = RAMO[id];
  e.tam = r.tam;
  e.flores = r.flores.flatMap(([fid, color, n]) => Array.from({ length: n }, () => ({ id: fid, color })));
  e.compania = Object.fromEntries(r.compania);
  e.papel = { id: r.papel[0], color: 'cachete', patron: 'colcha' };
  if (r.papel[0] === 'liso' || r.papel[0] === 'coreano') e.papel.color = r.papel[1];
  if (r.papel[0] === 'estampado') e.papel.patron = r.papel[1];
  e.liston = { id: 'algodon', color: r.liston };
  return e;
}

export function precioRamo(id) {
  return desgloseRamo(cargarRamo(estadoInicial(), id)).total;
}

// ---------- fechas ----------
export function ahoraLocal(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map((x) => [x.type, x.value]));
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour) + Number(p.minute) / 60 };
}

// Bloques que se pueden pedir en una fecha: nunca en el pasado ni ya empezados.
export function bloquesDisponibles(fecha, ahora = ahoraLocal()) {
  if (!fecha || fecha < ahora.fecha) return [];
  return BLOQUES.map((b, i) => ({ i, desde: b[0], hasta: b[1] })).filter((b) => fecha > ahora.fecha || b.desde > ahora.hora);
}

export function primeraFecha(ahora = ahoraLocal()) {
  if (bloquesDisponibles(ahora.fecha, ahora).length) return ahora.fecha;
  const d = new Date(ahora.fecha + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export const textoBloque = (i) => (BLOQUES[i] ? `de ${BLOQUES[i][0]} a ${BLOQUES[i][1]} h` : '');

export function textoFecha(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
}

// Errores del formulario de entrega: { campo: mensaje }
export function validarEntrega(e, ahora = ahoraLocal()) {
  const t = e.entrega;
  const err = {};
  if (!t.tipo) err.tipo = 'Elige envío o recolección.';
  if (!t.fecha) err.fecha = 'Elige un día.';
  else if (t.fecha < ahora.fecha) err.fecha = 'Ese día ya pasó.';
  if (t.bloque === null || !bloquesDisponibles(t.fecha, ahora).some((b) => b.i === t.bloque)) err.bloque = 'Elige un horario que todavía no empiece.';
  if (t.tipo === 'envio') {
    if (!t.recibe.trim()) err.recibe = 'Escribe quién lo recibe.';
    if (!t.direccion.trim()) err.direccion = 'Escribe la dirección.';
    if (t.telefono.replace(/\D/g, '').length < 10) err.telefono = 'Escribe un teléfono de 10 dígitos.';
    if (e.extras.tarjeta && !t.anonimo && !t.firma.trim()) err.firma = 'Firma la tarjeta o elige la firma secreta.';
  }
  return err;
}
