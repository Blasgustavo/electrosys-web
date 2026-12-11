import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularRoi } from './roi.mjs';

test('calcula horas y ahorro con supuestos base', () => {
  const r = calcularRoi({
    tecnicos: 10, tareasPorTecnicoDia: 6, diasMes: 22,
    minAdminPorTarea: 8, minRetrabajoPorTarea: 10,
    pctRetrabajo: 12, costoHora: 18,
  });
  assert.equal(r.tareasMes, 1320);
  assert.equal(Math.round(r.horasAdminMes), 176);
  assert.equal(Math.round(r.ahorroAdminMes), 3168);
  assert.equal(Math.round(r.ahorroRetrabajoMes), 475);
  assert.equal(Math.round(r.totalMes), 3643);
  assert.equal(Math.round(r.totalAnio), 43718);
});

test('rangos conservador <= realista <= optimista', () => {
  const r = calcularRoi({
    tecnicos: 5, tareasPorTecnicoDia: 4, diasMes: 20,
    minAdminPorTarea: 6, minRetrabajoPorTarea: 8,
    pctRetrabajo: 10, costoHora: 15,
  });
  assert.ok(r.conservador.totalAnio <= r.totalAnio);
  assert.ok(r.totalAnio <= r.optimista.totalAnio);
});

test('entradas invalidas se limpian a 0 y no rompen', () => {
  const r = calcularRoi({});
  assert.equal(r.tareasMes, 0);
  assert.equal(r.totalAnio, 0);
});
