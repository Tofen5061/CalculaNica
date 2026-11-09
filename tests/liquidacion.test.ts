// Pruebas de vacaciones, indemnización y liquidación. Se corren con: npm test
// Valores calculados a mano con el Código del Trabajo (arts. 42, 45, 76-78).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  diasVacacionesAcumulados,
  pagoVacaciones,
  indemnizacionAntiguedad,
  calcularLiquidacion,
  anioAguinaldoDeSalida,
  textoAntiguedad,
  leerFecha,
} from '../src/lib/nicaragua.ts';

const f = (s: string) => leerFecha(s)!;

test('Vacaciones: 2.5 días por mes', () => {
  assert.equal(diasVacacionesAcumulados(180), 15); // 6 meses
  assert.equal(diasVacacionesAcumulados(240), 20); // 8 meses
  assert.equal(diasVacacionesAcumulados(360), 30); // 1 año
  assert.equal(pagoVacaciones(12_000, 20), 8_000);
  assert.equal(pagoVacaciones(12_000, 15), 6_000);
});

test('Indemnización: despido sin causa', () => {
  assert.equal(indemnizacionAntiguedad(15_000, 720, 'despido').monto, 30_000); // 2 años
  assert.equal(indemnizacionAntiguedad(15_000, 1080, 'despido').monto, 45_000); // 3 años
  assert.equal(indemnizacionAntiguedad(15_000, 1800, 'despido').monto, 65_000); // 5 años: 3 + 2×2/3
  const tope = indemnizacionAntiguedad(15_000, 3600, 'despido'); // 10 años
  assert.equal(tope.monto, 75_000);
  assert.equal(tope.topeAplicado, true);
  const corto = indemnizacionAntiguedad(15_000, 120, 'despido'); // 4 meses: mínimo 1 mes
  assert.equal(corto.monto, 15_000);
  assert.equal(corto.minimoAplicado, true);
});

test('Indemnización: renuncia y despido con causa', () => {
  assert.equal(indemnizacionAntiguedad(15_000, 120, 'renuncia').monto, 5_000);
  assert.equal(indemnizacionAntiguedad(15_000, 720, 'renuncia').monto, 30_000);
  const causa = indemnizacionAntiguedad(15_000, 720, 'causa');
  assert.equal(causa.monto, 0);
  assert.equal(causa.aplica, false);
});

test('Año de aguinaldo según la salida', () => {
  assert.equal(anioAguinaldoDeSalida(f('2026-10-15')), 2026);
  assert.equal(anioAguinaldoDeSalida(f('2026-12-05')), 2027);
});

test('Liquidación completa: despido sin causa', () => {
  const r = calcularLiquidacion({
    salarioMensual: 15_000,
    inicio: f('2023-03-01'),
    salida: f('2026-10-15'),
    motivo: 'despido',
    diasSalarioPendiente: 15,
    diasVacacionesPendientes: 10,
  });
  assert.equal(r.diasTrabajados, 1305);
  assert.equal(r.salarioPendiente, 7_500);
  assert.equal(r.vacaciones, 5_000);
  assert.equal(r.aguinaldo.dias, 315);
  assert.equal(r.aguinaldo.aguinaldo, 13_125);
  assert.equal(r.indemnizacion.monto, 51_250);
  assert.equal(r.inssLaboral, 875);
  assert.equal(r.totalBruto, 76_875);
  assert.equal(r.totalAproximado, 76_000);
});

test('Liquidación: renuncia en diciembre cuenta el nuevo periodo', () => {
  const r = calcularLiquidacion({
    salarioMensual: 9_000,
    inicio: f('2025-06-01'),
    salida: f('2026-12-15'),
    motivo: 'causa',
    diasSalarioPendiente: 0,
    diasVacacionesPendientes: 0,
  });
  assert.equal(r.aguinaldo.dias, 15); // 1 al 15 de diciembre
  assert.equal(r.aguinaldo.aguinaldo, 0); // menos de un mes
  assert.equal(r.indemnizacion.monto, 0);
  assert.equal(r.totalBruto, 0);
});

test('Texto de antigüedad', () => {
  assert.equal(textoAntiguedad(1305), '3 años, 7 meses y 15 días');
  assert.equal(textoAntiguedad(360), '1 año');
  assert.equal(textoAntiguedad(45), '1 mes y 15 días');
});
