# CalculaNica

**Calculadoras laborales de Nicaragua, gratis y al día con la ley.**
Salario neto con INSS e IR, aguinaldo, liquidación, vacaciones e indemnización.

**Sitio en línea: https://calculanica.netlify.app**

![Calculadora de salario neto de CalculaNica](docs/escritorio.png)

<p>
  <img src="docs/celular.png" alt="CalculaNica en el celular" width="260">
  &nbsp;
  <img src="docs/oscuro.png" alt="Inicio de CalculaNica en modo oscuro" width="520">
</p>

## Por qué existe

En Nicaragua, saber cuánto te toca de salario neto, aguinaldo o liquidación suele
significar leer decretos, buscar la tabla del IR o confiar en una hoja de Excel de alguien
más. CalculaNica lo resuelve en segundos, sin registro, y muestra cada paso del cálculo con
el artículo de la ley que lo respalda.

**Impacto:** un video que mostraba el sitio pasó las 38 mil vistas y más de 600 personas
lo guardaron. Desde entonces el sitio tiene visitas y cálculos reales todos los días,
medidos con Google Analytics.

## Las calculadoras

| Calculadora | Qué responde |
| --- | --- |
| [Salario neto con INSS e IR](https://calculanica.netlify.app/salario-neto-inss-ir/) | Cuánto llega a tu bolsillo y cuánto paga el empleador |
| [Aguinaldo](https://calculanica.netlify.app/aguinaldo/) | Cuánto te toca según tu fecha de ingreso o de salida |
| [Liquidación laboral](https://calculanica.netlify.app/liquidacion/) | Salario pendiente, vacaciones, aguinaldo e indemnización al salir |
| [Vacaciones](https://calculanica.netlify.app/vacaciones/) | Días acumulados y cuánto valen |
| [Indemnización por antigüedad](https://calculanica.netlify.app/indemnizacion/) | Lo que corresponde por despido o renuncia (art. 45) |

## Lo técnico que vale la pena mirar

- **Las fórmulas están separadas de la interfaz.** Todo el cálculo vive en
  [`src/lib/nicaragua.ts`](src/lib/nicaragua.ts) como funciones puras, con las tasas y la
  tabla del IR en un solo lugar.
- **Hay 18 pruebas automáticas** ([`tests/`](tests/)) con casos calculados a mano: salarios
  de ejemplo, aguinaldo por fechas y una liquidación completa. Se corren con el test runner
  nativo de Node, sin dependencias extra.
- **Cada tasa está verificada contra la fuente oficial** (La Gaceta, Ley 822 y Código del
  Trabajo). La tabla de fuentes está más abajo.
- **El sitio es rápido en celular:** [Astro](https://astro.build) genera HTML estático, y
  cada página carga solo el poco JavaScript que necesita su calculadora.
- **SEO cuidado:** título, descripción y URL canónica por página, imagen para compartir,
  datos estructurados (FAQ, aplicación web y migas), sitemap y robots.txt.
- **Diseño propio con modo claro y oscuro**, que respeta el tema del sistema y recuerda
  la elección. Los formularios y botones tienen etiquetas accesibles.
- **Medición responsable:** Google Analytics solo se carga en el sitio publicado, no en
  local ni en las vistas previas. Registra eventos propios: cálculos hechos y clics a
  Tofen ERP, con parámetros UTM.
- **Publicación continua:** cada cambio en `main` se publica solo en Netlify, y cada pull
  request tiene su vista previa.

## Correrlo en tu computadora

Necesitas Node.js 22.23 o más nuevo (se probó con Node 24).

```bash
npm install
npm run dev     # http://localhost:4321
```

| Comando           | Qué hace                                          |
| ----------------- | ------------------------------------------------- |
| `npm test`        | Prueba los cálculos con salarios de ejemplo       |
| `npm run build`   | Genera el sitio final en la carpeta `dist/`       |
| `npm run preview` | Muestra en local el sitio ya generado             |

## Cómo está organizado

```
src/
  lib/nicaragua.ts      Tasas, tabla del IR y fórmulas (un solo lugar para actualizar)
  lib/seo.ts            Datos estructurados (FAQ, calculadora, migas)
  data/sitio.ts         URL del sitio, Analytics, fecha de revisión y lista de calculadoras
  layouts/Base.astro    Encabezado, menú, SEO, aviso de Tofen ERP y pie
  components/           Preguntas frecuentes, fuentes, íconos, etc.
  pages/                Una página por calculadora
  styles/               Estilo (azul de Nicaragua, claro y oscuro)
tests/                  Pruebas de los cálculos
scripts/generar-og.mjs  Genera public/og.png (imagen al compartir)
```

Para agregar una calculadora nueva:

1. Agrega la fórmula en `src/lib/nicaragua.ts` y su prueba en `tests/`.
2. Crea la página en `src/pages/` (copia una existente como base).
3. Agrégala a `CALCULADORAS` en `src/data/sitio.ts`. Aparece sola en el menú, el inicio y el sitemap.

## Fuentes de las tasas (revisadas el 9 de noviembre de 2026)

| Dato | Valor | Fuente |
| --- | --- | --- |
| INSS laboral (régimen integral) | 7 % (IVM 4.75 % + Enfermedad y Maternidad 2.25 %) | Decreto 06-2019, art. 11 (La Gaceta No. 21, 01-02-2019) |
| INSS patronal | 21.5 % (menos de 50 trabajadores) / 22.5 % (50 o más) | Decreto 06-2019, art. 11 |
| Techo de salario para el INSS | No hay desde el 1-feb-2019 | Decreto 06-2019, art. 16 |
| IR de salarios | Tabla progresiva anual: 0 %, 15 %, 20 %, 25 %, 30 % | Ley 822, art. 23 (la cláusula de rebaja anual fue derogada) |
| Base del IR | Salario menos INSS laboral, por 12 | Ley 822, art. 21 |
| Aguinaldo | 1 mes por año (proporcional), pago a más tardar el 10 de diciembre, exento | Código del Trabajo, art. 93 a 97 |
| Vacaciones | 15 días por cada 6 meses (2.5 por mes), con el último salario ordinario | Código del Trabajo, art. 76 a 79 |
| Indemnización por antigüedad | 1 mes por año los primeros 3 años, 20 días por año desde el cuarto; mínimo 1 mes, máximo 5 | Código del Trabajo, art. 45 (renuncia: art. 43) |
| Liquidación | Salario pendiente + vacaciones + aguinaldo proporcional (siempre, art. 42) + antigüedad si aplica | Código del Trabajo, art. 42 a 48 y 77 |

Si cambia una tasa, actualiza `src/lib/nicaragua.ts`, las pruebas y `FECHA_REVISION` en
`src/data/sitio.ts`.

Los resultados son una estimación con fines informativos. No sustituyen la asesoría de un
abogado laboral ni del MITRAB.

## Autor

Diseñado y desarrollado por **Tofen Software Solutions**, que se dedica al desarrollo de
sistemas y apps.

- Portafolio: https://tofenportfolio.netlify.app
- Otro producto: [Tofen ERP](https://tofenerp-landing.netlify.app), sistema de agenda,
  créditos y finanzas para negocios en Nicaragua.

---

### In English

**CalculaNica** is a free web app with Nicaraguan labor calculators: net salary after
social security and income tax, 13th-month bonus, severance, vacation pay and seniority
compensation.

- **Stack:** Astro (static HTML), TypeScript and Node's built-in test runner; deployed on Netlify.
- **Engineering:** calculation logic is kept in pure, unit-tested functions, and every rate
  is checked against the official legal source.
- **Product:** includes SEO, dark mode and privacy-aware analytics.
- **Reach:** a video showing the site passed 38k views, and it has had real daily usage since.
