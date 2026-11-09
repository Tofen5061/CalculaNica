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
