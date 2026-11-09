// Pruebas de los cálculos. Se corren con: npm test
// Los valores esperados están calculados a mano con la tabla del art. 23 (Ley 822)
// y las tasas del Decreto 06-2019.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calcularSalarioNeto,
  irAnual,
  aguinaldoPorDias,
  aguinaldoPorFechas,
  diasComerciales,
  leerFecha,
  cordobas,
} from '../src/lib/nicaragua.ts';

test('IR anual por tramos', () => {
  assert.equal(irAnual(0), 0);
  assert.equal(irAnual(100_000), 0);
  assert.equal(irAnual(200_000), 15_000);
  assert.equal(irAnual(350_000), 45_000);
  assert.equal(irAnual(500_000), 82_500);
  assert.equal(irAnual(600_000), 112_500);
});

test('Salario C$ 8,000: no paga IR', () => {
  const r = calcularSalarioNeto(8_000);
  assert.equal(r.inssLaboral, 560);
  assert.equal(r.irMensual, 0);
  assert.equal(r.neto, 7_440);
  assert.equal(r.inssPatronal, 1_720);
});

test('Salario C$ 10,000', () => {
  const r = calcularSalarioNeto(10_000);
  assert.equal(r.inssLaboral, 700);
  assert.equal(r.baseIRAnual, 111_600);
  assert.equal(r.irAnual, 1_740);
  assert.equal(r.irMensual, 145);
  assert.equal(r.neto, 9_155);
  assert.equal(r.inssPatronal, 2_150);
});

test('Salario C$ 25,000', () => {
  const r = calcularSalarioNeto(25_000);
  assert.equal(r.inssLaboral, 1_750);
  assert.equal(r.baseIRAnual, 279_000);
  assert.equal(r.irAnual, 30_800);
  assert.equal(r.irMensual, 2_566.67);
  assert.equal(r.neto, 20_683.33);
});

test('Salario C$ 50,000, empleador de 50 o más', () => {
  const r = calcularSalarioNeto(50_000, { empleadorGrande: true });
  assert.equal(r.inssLaboral, 3_500);
  assert.equal(r.baseIRAnual, 558_000);
  assert.equal(r.irAnual, 99_900);
  assert.equal(r.irMensual, 8_325);
  assert.equal(r.neto, 38_175);
  assert.equal(r.inssPatronal, 11_250);
  assert.equal(r.costoEmpleador, 61_250);
});

test('Días comerciales', () => {
  const d = (s: string) => leerFecha(s)!;
  assert.equal(diasComerciales(d('2025-12-01'), d('2026-11-30')), 360);
  assert.equal(diasComerciales(d('2026-03-15'), d('2026-11-30')), 256);
  assert.equal(diasComerciales(d('2026-02-01'), d('2026-02-28')), 30);
  assert.equal(diasComerciales(d('2026-11-01'), d('2026-11-30')), 30);
  assert.equal(leerFecha('2026-02-30'), null);
});

test('Aguinaldo año completo', () => {
  const r = aguinaldoPorFechas(15_000, leerFecha('2020-05-10')!, 2026);
  assert.equal(r.dias, 360);
  assert.equal(r.aguinaldo, 15_000);
  assert.equal(r.diasDeSalario, 30);
});

test('Aguinaldo desde el 15 de marzo', () => {
  const r = aguinaldoPorFechas(15_000, leerFecha('2026-03-15')!, 2026);
  assert.equal(r.dias, 256);
  assert.equal(r.meses, 8);
  assert.equal(r.diasSueltos, 16);
  assert.equal(r.aguinaldo, 10_666.67);
});

test('Aguinaldo con salida el 30 de junio', () => {
  const r = aguinaldoPorFechas(15_000, leerFecha('2019-01-01')!, 2026, leerFecha('2026-06-30'));
  assert.equal(r.dias, 210);
  assert.equal(r.aguinaldo, 8_750);
});

test('Aguinaldo por meses y menos de un mes', () => {
  assert.equal(aguinaldoPorDias(12_000, 6 * 30).aguinaldo, 6_000);
  const corto = aguinaldoPorDias(12_000, 20);
  assert.equal(corto.menosDeUnMes, true);
  assert.equal(corto.aguinaldo, 0);
});

test('Formato de córdobas', () => {
  assert.equal(cordobas(20683.33), 'C$ 20,683.33');
  assert.equal(cordobas(0), 'C$ 0.00');
});
