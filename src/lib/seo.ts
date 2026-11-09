// Ayudantes para datos estructurados (schema.org).

export interface Pregunta {
  pregunta: string;
  respuesta: string;
}

/** Schema FAQPage a partir de la lista de preguntas de la página. */
export function faqSchema(preguntas: Pregunta[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: preguntas.map((p) => ({
      '@type': 'Question',
      name: p.pregunta,
      acceptedAnswer: { '@type': 'Answer', text: p.respuesta },
    })),
  };
}

/** Schema de la calculadora como aplicación web gratuita. */
export function calculadoraSchema(nombre: string, descripcion: string, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: nombre,
    description: descripcion,
    url,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Cualquiera (navegador web)',
    inLanguage: 'es-NI',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'NIO' },
  };
}

/** Migas de pan: Inicio > Página. */
export function migasSchema(sitio: URL | undefined, titulo: string, ruta: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: new URL('/', sitio).href },
      { '@type': 'ListItem', position: 2, name: titulo, item: new URL(ruta, sitio).href },
    ],
  };
}
