// Reglas de cálculo laboral de Nicaragua.
// Funciones puras: se usan en las páginas (navegador) y en las pruebas (Node).
// Si cambia una tasa o la tabla, se cambia solo aquí.

/* ------------------------------------------------------------------ */
/* INSS: Decreto Presidencial 06-2019 (La Gaceta No. 21, 01-02-2019)   */
/* Régimen integral, vigente desde el 1 de febrero de 2019.            */
/* ------------------------------------------------------------------ */

/** Cuota laboral del régimen integral: IVM 4.75 % + Enfermedad y Maternidad 2.25 %. */
export const INSS_LABORAL = 0.07;

/**
 * Cuota patronal del régimen integral:
 * IVM 13.5 % (50 o más trabajadores) o 12.5 % (menos de 50)
 * + Riesgos Profesionales 1.5 % + Víctimas de Guerra 1.5 % + Enfermedad y Maternidad 6 %.
 */
export const INSS_PATRONAL_MENOS_50 = 0.215;
export const INSS_PATRONAL_50_O_MAS = 0.225;

/** Desde el 1 de febrero de 2019 no hay techo (límite máximo) de salario cotizable (art. 16). */
export const INSS_TECHO: number | null = null;

/* ------------------------------------------------------------------ */
/* IR de rentas del trabajo: Ley 822, Ley de Concertación Tributaria,   */
/* art. 23. La cláusula de reducción anual fue derogada por reforma.    */
/* ------------------------------------------------------------------ */

export interface TramoIR {
  /** Renta neta anual desde la que aplica el tramo (exceso sobre este valor). */
  desde: number;
  /** Límite superior del tramo (Infinity en el último). */
  hasta: number;
  /** Impuesto fijo acumulado de los tramos anteriores. */
  base: number;
  /** Porcentaje que se aplica sobre el exceso. */
  tasa: number;
}

export const TABLA_IR: TramoIR[] = [
  { desde: 0, hasta: 100_000, base: 0, tasa: 0 },
  { desde: 100_000, hasta: 200_000, base: 0, tasa: 0.15 },
  { desde: 200_000, hasta: 350_000, base: 15_000, tasa: 0.2 },
  { desde: 350_000, hasta: 500_000, base: 45_000, tasa: 0.25 },
  { desde: 500_000, hasta: Infinity, base: 82_500, tasa: 0.3 },
];

/** Redondea a centavos evitando errores de coma flotante. */
export function redondear(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Busca el tramo de la tabla que corresponde a una renta neta anual. */
export function tramoIR(rentaNetaAnual: number): TramoIR {
  return (
    TABLA_IR.find((t) => rentaNetaAnual > t.desde && rentaNetaAnual <= t.hasta) ??
    TABLA_IR[0]
  );
}

/** IR anual según la tarifa progresiva del art. 23. */
export function irAnual(rentaNetaAnual: number): number {
  if (!(rentaNetaAnual > 0)) return 0;
  const t = tramoIR(rentaNetaAnual);
  return t.base + (rentaNetaAnual - t.desde) * t.tasa;
}

export interface ResultadoSalario {
  bruto: number;
  inssLaboral: number;
  /** Salario mensual menos INSS: es la base del IR. */
  baseIRMensual: number;
  /** Base anualizada (x 12) con la que se busca el tramo. */
  baseIRAnual: number;
  tramo: TramoIR;
  irAnual: number;
  irMensual: number;
  neto: number;
  inssPatronal: number;
  tasaPatronal: number;
  /** Costo total para el empleador: salario + INSS patronal (sin INATEC). */
  costoEmpleador: number;
}

/**
 * Calcula el salario neto mensual de un salario fijo.
 * 1) INSS laboral = 7 % del bruto.
 * 2) Base del IR = bruto - INSS, anualizada (x 12).
 * 3) IR anual por tabla progresiva, dividido entre 12.
 */
export function calcularSalarioNeto(
  brutoMensual: number,
  opciones: { empleadorGrande?: boolean } = {},
): ResultadoSalario {
  const bruto = Math.max(0, Number(brutoMensual) || 0);
  const baseINSS = INSS_TECHO === null ? bruto : Math.min(bruto, INSS_TECHO);
  const inssLaboral = redondear(baseINSS * INSS_LABORAL);
  const baseIRMensual = redondear(bruto - inssLaboral);
  const baseIRAnual = redondear(baseIRMensual * 12);
  const irA = redondear(irAnual(baseIRAnual));
  const irMensual = redondear(irA / 12);
  const tasaPatronal = opciones.empleadorGrande
    ? INSS_PATRONAL_50_O_MAS
    : INSS_PATRONAL_MENOS_50;
  const inssPatronal = redondear(baseINSS * tasaPatronal);
  return {
    bruto,
    inssLaboral,
    baseIRMensual,
    baseIRAnual,
    tramo: tramoIR(baseIRAnual),
    irAnual: irA,
    irMensual,
    neto: redondear(bruto - inssLaboral - irMensual),
    inssPatronal,
    tasaPatronal,
    costoEmpleador: redondear(bruto + inssPatronal),
  };
}

/* ------------------------------------------------------------------ */
/* Aguinaldo o décimo tercer mes: Código del Trabajo, arts. 93 a 98.   */
/* Periodo: 1 de diciembre al 30 de noviembre.                          */
/* Se pagan 2.5 días de salario por cada mes (30 días) trabajado.      */
/* ------------------------------------------------------------------ */

export interface Fecha {
  anio: number;
  /** 1 a 12 */
  mes: number;
  dia: number;
}

/** Convierte "AAAA-MM-DD" en Fecha. Devuelve null si no es válida. */
export function leerFecha(texto: string): Fecha | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto?.trim() ?? '');
  if (!m) return null;
  const f = { anio: +m[1], mes: +m[2], dia: +m[3] };
  const d = new Date(Date.UTC(f.anio, f.mes - 1, f.dia));
  if (d.getUTCMonth() !== f.mes - 1 || d.getUTCDate() !== f.dia) return null;
  return f;
}

function comparar(a: Fecha, b: Fecha): number {
  return a.anio - b.anio || a.mes - b.mes || a.dia - b.dia;
}

function ultimoDiaDelMes(f: Fecha): boolean {
  return new Date(Date.UTC(f.anio, f.mes, 0)).getUTCDate() === f.dia;
}

/**
 * Días trabajados con meses comerciales de 30 días, contando el primer y el
 * último día. Un periodo completo (1 dic al 30 nov) da 360 días.
 */
export function diasComerciales(inicio: Fecha, fin: Fecha): number {
  if (comparar(fin, inicio) < 0) return 0;
  const d1 = Math.min(inicio.dia, 30);
  // El último día de cualquier mes cuenta como día 30 (incluido febrero).
  const d2 = ultimoDiaDelMes(fin) ? 30 : Math.min(fin.dia, 30);
  return (fin.anio - inicio.anio) * 360 + (fin.mes - inicio.mes) * 30 + (d2 - d1) + 1;
}

/** Periodo del aguinaldo que se paga en diciembre del año indicado. */
export function periodoAguinaldo(anioPago: number): { inicio: Fecha; fin: Fecha } {
  return {
    inicio: { anio: anioPago - 1, mes: 12, dia: 1 },
    fin: { anio: anioPago, mes: 11, dia: 30 },
  };
}

export interface ResultadoAguinaldo {
  salario: number;
  dias: number;
  meses: number;
  diasSueltos: number;
  /** Días de salario que corresponden (2.5 por mes, 30 en el año completo). */
  diasDeSalario: number;
  aguinaldo: number;
  /** true cuando trabajó menos de un mes: la ley no da proporcional (art. 93). */
  menosDeUnMes: boolean;
  completo: boolean;
}

/** Aguinaldo a partir de los días trabajados dentro del periodo (máx. 360). */
export function aguinaldoPorDias(salarioMensual: number, diasTrabajados: number): ResultadoAguinaldo {
  const salario = Math.max(0, Number(salarioMensual) || 0);
  const dias = Math.max(0, Math.min(360, Math.floor(Number(diasTrabajados) || 0)));
  // Art. 93: la parte proporcional aplica desde un mes trabajado.
  const menosDeUnMes = dias < 30;
  const aguinaldo = menosDeUnMes ? 0 : redondear((salario * dias) / 360);
  return {
    salario,
    dias,
    meses: Math.floor(dias / 30),
    diasSueltos: dias % 30,
    diasDeSalario: redondear(dias / 12),
    aguinaldo,
    menosDeUnMes,
    completo: dias >= 360,
  };
}

/**
 * Aguinaldo según la fecha de inicio (y, si ya terminó, la fecha de salida).
 * Solo cuentan los días dentro del periodo 1 dic (año anterior) a 30 nov.
 */
export function aguinaldoPorFechas(
  salarioMensual: number,
  inicioTrabajo: Fecha,
  anioPago: number,
  salida?: Fecha | null,
): ResultadoAguinaldo {
  const periodo = periodoAguinaldo(anioPago);
  const desde = comparar(inicioTrabajo, periodo.inicio) > 0 ? inicioTrabajo : periodo.inicio;
  const hasta = salida && comparar(salida, periodo.fin) < 0 ? salida : periodo.fin;
  return aguinaldoPorDias(salarioMensual, diasComerciales(desde, hasta));
}

/**
 * Año del aguinaldo al que pertenece una fecha de salida.
 * Una salida en diciembre ya cae en el periodo que se paga el diciembre siguiente.
 */
export function anioAguinaldoDeSalida(salida: Fecha): number {
  return salida.mes === 12 ? salida.anio + 1 : salida.anio;
}

/* ------------------------------------------------------------------ */
/* Vacaciones: Código del Trabajo, arts. 76 a 79.                      */
/* 15 días por cada 6 meses = 2.5 días por mes = 30 días por año.      */
/* Se pagan con el último salario ordinario (art. 78).                 */
/* ------------------------------------------------------------------ */

/** Días de vacaciones que se acumulan por días trabajados (2.5 por cada 30). */
export function diasVacacionesAcumulados(diasTrabajados: number): number {
  return redondear(Math.max(0, diasTrabajados) / 12);
}

/** Pago de vacaciones: salario diario (salario ÷ 30) por los días pendientes. */
export function pagoVacaciones(salarioMensual: number, diasPendientes: number): number {
  const salario = Math.max(0, Number(salarioMensual) || 0);
  return redondear((salario / 30) * Math.max(0, Number(diasPendientes) || 0));
}

/* ------------------------------------------------------------------ */
/* Indemnización por antigüedad: Código del Trabajo, art. 43 y 45.     */
/* 1 mes por cada uno de los primeros 3 años, 20 días por año desde el  */
/* cuarto, fracciones proporcionales; mínimo 1 mes, máximo 5 meses.    */
/* ------------------------------------------------------------------ */

/**
 * Motivo de salida:
 * - despido: el empleador termina el contrato sin causa justificada (art. 45).
 * - renuncia: renuncia o mutuo acuerdo; conserva el derecho por antigüedad (art. 43).
 * - causa: despido con causa justificada (art. 48): solo vacaciones y aguinaldo (art. 42).
 */
export type MotivoSalida = 'despido' | 'renuncia' | 'causa';

export const INDEMNIZACION_MAX_MESES = 5;
export const INDEMNIZACION_MIN_MESES = 1;

export interface ResultadoIndemnizacion {
  anios: number;
  /** Meses de salario que corresponden (con decimales). */
  meses: number;
  monto: number;
  /** true si se aplicó el mínimo de un mes (solo despido sin causa). */
  minimoAplicado: boolean;
  /** true si se llegó al tope de cinco meses. */
  topeAplicado: boolean;
  aplica: boolean;
}

export function indemnizacionAntiguedad(
  salarioMensual: number,
  diasTrabajados: number,
  motivo: MotivoSalida,
): ResultadoIndemnizacion {
  const salario = Math.max(0, Number(salarioMensual) || 0);
  const anios = Math.max(0, diasTrabajados) / 360;
  if (motivo === 'causa') {
    return { anios, meses: 0, monto: 0, minimoAplicado: false, topeAplicado: false, aplica: false };
  }
  // Primeros tres años: un mes por año. Desde el cuarto: 20 días (2/3 de mes) por año.
  let meses = Math.min(anios, 3) + Math.max(anios - 3, 0) * (20 / 30);
  const topeAplicado = meses >= INDEMNIZACION_MAX_MESES;
  meses = Math.min(meses, INDEMNIZACION_MAX_MESES);
  // El mínimo de un mes es para el despido sin causa (art. 45).
  const minimoAplicado = motivo === 'despido' && anios > 0 && meses < INDEMNIZACION_MIN_MESES;
  if (minimoAplicado) meses = INDEMNIZACION_MIN_MESES;
  return {
    anios,
    meses,
    monto: redondear(salario * meses),
    minimoAplicado,
    topeAplicado,
    aplica: true,
  };
}

/* ------------------------------------------------------------------ */
/* Liquidación final: Código del Trabajo, arts. 42, 45 y 77.           */
/* ------------------------------------------------------------------ */

export interface DatosLiquidacion {
  salarioMensual: number;
  inicio: Fecha;
  salida: Fecha;
  motivo: MotivoSalida;
  /** Días del último periodo trabajados y aún no pagados (0 a 30). */
  diasSalarioPendiente: number;
  /** Días de vacaciones acumulados y no tomados. */
  diasVacacionesPendientes: number;
}

export interface ResultadoLiquidacion {
  diasTrabajados: number;
  salarioPendiente: number;
  vacaciones: number;
  aguinaldo: ResultadoAguinaldo;
  indemnizacion: ResultadoIndemnizacion;
  /** INSS laboral (7 %) sobre salario pendiente y vacaciones. */
  inssLaboral: number;
  totalBruto: number;
  /** Total menos INSS (no incluye una posible retención de IR). */
  totalAproximado: number;
}

export function calcularLiquidacion(d: DatosLiquidacion): ResultadoLiquidacion {
  const salario = Math.max(0, Number(d.salarioMensual) || 0);
  const diasTrabajados = diasComerciales(d.inicio, d.salida);
  const salarioPendiente = redondear(
    (salario / 30) * Math.min(30, Math.max(0, Number(d.diasSalarioPendiente) || 0)),
  );
  const vacaciones = pagoVacaciones(salario, d.diasVacacionesPendientes);
  const aguinaldo = aguinaldoPorFechas(salario, d.inicio, anioAguinaldoDeSalida(d.salida), d.salida);
  const indemnizacion = indemnizacionAntiguedad(salario, diasTrabajados, d.motivo);
  // Salario y vacaciones cotizan INSS; aguinaldo e indemnización están exentos.
  const inssLaboral = redondear((salarioPendiente + vacaciones) * INSS_LABORAL);
  const totalBruto = redondear(salarioPendiente + vacaciones + aguinaldo.aguinaldo + indemnizacion.monto);
  return {
    diasTrabajados,
    salarioPendiente,
    vacaciones,
    aguinaldo,
    indemnizacion,
    inssLaboral,
    totalBruto,
    totalAproximado: redondear(totalBruto - inssLaboral),
  };
}

/** Años, meses y días a partir de días comerciales: "3 años, 7 meses y 15 días". */
export function textoAntiguedad(dias: number): string {
  const anios = Math.floor(dias / 360);
  const meses = Math.floor((dias % 360) / 30);
  const resto = dias % 30;
  const partes = [
    anios ? `${anios} ${anios === 1 ? 'año' : 'años'}` : '',
    meses ? `${meses} ${meses === 1 ? 'mes' : 'meses'}` : '',
    resto ? `${resto} ${resto === 1 ? 'día' : 'días'}` : '',
  ].filter(Boolean);
  if (partes.length === 0) return '0 días';
  return partes.length === 1 ? partes[0] : `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}`;
}

/* ------------------------------------------------------------------ */
/* Formato                                                             */
/* ------------------------------------------------------------------ */

/** Formato de córdobas: C$ 12,345.67 */
export function cordobas(valor: number): string {
  const signo = valor < 0 ? '-' : '';
  const texto = Math.abs(valor).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  // Espacio que no se corta: "C$" nunca queda separado del número
  return `${signo}C$ ${texto}`;
}

/** Formato de porcentaje sin ceros de sobra: 7 %, 22.5 % */
export function porcentaje(tasa: number): string {
  return `${redondear(tasa * 100).toLocaleString('en-US', { maximumFractionDigits: 2 })} %`;
}
