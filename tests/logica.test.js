import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estadoInicial, agregarFlor, cambiarTamano, sobrantes, manojos, cuenta, precioRamo,
  bloquesDisponibles, primeraFecha, validarEntrega, completo,
} from '../src/logica.js';
import { RAMOS, FLORES, COMPANIA } from '../src/datos.js';

const ejemplo = () => {
  const e = estadoInicial();
  cambiarTamano(e, 'boton');
  agregarFlor(e, 'peonia');
  agregarFlor(e, 'rosa');
  agregarFlor(e, 'rosa');
  manojos(e, 'eucalipto', 1);
  e.papel.id = 'coreano';
  return e;
};

test('ejemplo del encargo: $405 y $645', () => {
  const e = ejemplo();
  assert.equal(cuenta(e).total, 405);
  e.extras.caja = true;
  e.entrega.tipo = 'envio';
  assert.equal(cuenta(e).total, 645);
  e.entrega.tipo = 'recoger';
  assert.equal(cuenta(e).total, 555);
});

test('los 12 ramos cuestan lo mismo que en el catálogo', () => {
  const catalogo = { sole: 105, nina: 185, memo: 290, pita: 385, 'rosa-maria': 450, tulia: 705, ines: 525, pepa: 555, celeste: 690, ana: 1075, leonor: 1250, reina: 1840 };
  assert.equal(RAMOS.length, 12);
  for (const r of RAMOS) assert.equal(precioRamo(r.id), catalogo[r.id], r.id);
});

test('ejemplo del catálogo: $345', () => {
  const e = estadoInicial();
  cambiarTamano(e, 'flor');
  for (let i = 0; i < 3; i++) { agregarFlor(e, 'crisantemo'); agregarFlor(e, 'alstroemeria'); }
  manojos(e, 'nube', 1);
  manojos(e, 'helecho', 1);
  e.papel.id = 'liso';
  assert.equal(cuenta(e).total, 345);
});

test('18 flores y 8 plantas de compañía', () => {
  assert.equal(FLORES.length, 18);
  assert.equal(COMPANIA.length, 8);
});

test('el tamaño fija el número exacto de flores', () => {
  const e = estadoInicial();
  assert.equal(agregarFlor(e, 'rosa'), false);
  cambiarTamano(e, 'boton');
  for (let i = 0; i < 3; i++) assert.ok(agregarFlor(e, 'rosa'));
  assert.equal(agregarFlor(e, 'rosa'), false);
  assert.ok(completo(e));
});

test('al reducir hay que elegir qué flores quitar', () => {
  const e = ejemplo();
  assert.equal(sobrantes(e, 'brote'), 2);
  assert.equal(cambiarTamano(e, 'brote', [1]), false);
  assert.equal(e.flores.length, 3);
  assert.ok(cambiarTamano(e, 'brote', [0, 2]));
  assert.deepEqual(e.flores.map((f) => f.id), ['rosa']);
});

test('no hay fechas ni horarios pasados', () => {
  const ahora = { fecha: '2026-12-26', hora: 14.5 };
  assert.deepEqual(bloquesDisponibles('2026-12-25', ahora), []);
  assert.deepEqual(bloquesDisponibles('2026-12-26', ahora).map((b) => b.desde), [16, 18]);
  assert.equal(bloquesDisponibles('2026-12-27', ahora).length, 5);
  assert.equal(primeraFecha({ fecha: '2026-12-31', hora: 18 }), '2027-01-01');
  const e = ejemplo();
  Object.assign(e.entrega, { tipo: 'recoger', fecha: '2026-12-26', bloque: 0 });
  assert.ok(validarEntrega(e, ahora).bloque);
  e.entrega.bloque = 3;
  assert.deepEqual(validarEntrega(e, ahora), {});
});

test('el envío pide sus datos', () => {
  const e = ejemplo();
  Object.assign(e.entrega, { tipo: 'envio', fecha: '2026-12-27', bloque: 0 });
  assert.deepEqual(Object.keys(validarEntrega(e, { fecha: '2026-12-26', hora: 9 })).sort(), ['direccion', 'recibe', 'telefono']);
});
