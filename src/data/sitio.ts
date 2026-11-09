// Datos generales del sitio. Cambia SITE_URL cuando tengas dominio propio.
export const SITE_URL = 'https://calculanica.netlify.app';

export const SITIO = {
  nombre: 'CalculaNica',
  lema: 'Calculadoras de Nicaragua',
  descripcion:
    'Calculadoras gratis para Nicaragua: salario neto con INSS e IR, aguinaldo y más. Rápidas, claras y actualizadas con la ley vigente.',
  /** Sitio público y gratuito; Tofen aparece como quien lo desarrolla. */
  desarrollador: 'Tofen',
  tofenERP: 'https://tofenmanagement.netlify.app',
};

/** Fecha en que se revisaron las fuentes oficiales por última vez. */
export const FECHA_REVISION = '9 de noviembre de 2026';

export interface Calculadora {
  ruta: string;
  titulo: string;
  corto: string;
  descripcion: string;
  icono: 'billetera' | 'regalo';
  nuevo?: boolean;
}

/** Lista de calculadoras: alimenta el menú y la página de inicio. */
export const CALCULADORAS: Calculadora[] = [
  {
    ruta: '/salario-neto-inss-ir/',
    titulo: 'Salario neto con INSS e IR',
    corto: 'Salario neto',
    descripcion: 'Cuánto recibes al mes después del INSS laboral y el IR.',
    icono: 'billetera',
  },
  {
    ruta: '/aguinaldo/',
    titulo: 'Aguinaldo (décimo tercer mes)',
    corto: 'Aguinaldo',
    descripcion: 'Cuánto te toca de aguinaldo según tu salario y el tiempo trabajado.',
    icono: 'regalo',
    nuevo: true, // muestra la etiqueta "Temporada" en el inicio
  },
];
