# CalculaNica

Sitio público y gratis de calculadoras laborales y financieras de Nicaragua:
**https://calculanica.netlify.app**

Desarrollado por Tofen. El sitio tiene identidad propia (azul de la bandera de Nicaragua) y Tofen
aparece solo como desarrollador: sello en el pie y un aviso suave de
[Tofen ERP](https://tofenmanagement.netlify.app) al final de cada página.

- **Salario neto con INSS e IR**: `/salario-neto-inss-ir/`
- **Aguinaldo (décimo tercer mes)**: `/aguinaldo/`
- **Liquidación laboral**: `/liquidacion/`
- **Vacaciones**: `/vacaciones/`
- **Indemnización por antigüedad**: `/indemnizacion/`

Hecho con [Astro](https://astro.build) 7: cada página se genera como HTML estático (rápido en
celular y fácil de leer para Google). El cálculo corre en el navegador con un poco de
JavaScript (unos 4 KB por página).

## Correrlo en tu computadora

Necesitas Node.js 22.23 o más nuevo (se probó con Node 24).

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:4321.

Otros comandos:

| Comando           | Qué hace                                          |
| ----------------- | ------------------------------------------------- |
| `npm test`        | Prueba los cálculos con salarios de ejemplo       |
| `npm run build`   | Genera el sitio final en la carpeta `dist/`       |
| `npm run preview` | Muestra en local el sitio ya generado             |

## Publicación (Netlify)

Ya está conectado: el proyecto `calculanica` en Netlify publica la rama `main` del repositorio
`Tofen5061/TofenCalculadoras` cada vez que cambia. Cada pull request recibe una vista previa propia.
La configuración está en `netlify.toml` (comando `npm run build`, carpeta `dist`, Node 24).

### La dirección del sitio

La URL pública está en `src/data/sitio.ts` (`SITE_URL`). Se usa para el `sitemap`, el
`robots.txt`, las URL canónicas y la imagen al compartir. Cuando compres un dominio propio,
cámbiala ahí y en Netlify.

### Después de publicar (Google)

1. Entra a [Google Search Console](https://search.google.com/search-console) y agrega el sitio.
2. Envía el sitemap: `https://calculanica.netlify.app/sitemap-index.xml`.

## Cómo está organizado

```
src/
  lib/nicaragua.ts      Tasas, tabla del IR y fórmulas (un solo lugar para actualizar)
  lib/seo.ts            Datos estructurados (FAQ, calculadora, migas)
  data/sitio.ts         URL del sitio, fecha de revisión y lista de calculadoras (menú e inicio)
  layouts/Base.astro    Encabezado, menú, SEO, llamado a Tofen ERP y pie
  components/           Preguntas frecuentes, fuentes, íconos, etc.
  pages/                Una página por calculadora
  styles/               Estilo (azul de Nicaragua, claro y oscuro; naranja solo en el sello de Tofen)
tests/                  Pruebas de los cálculos
scripts/generar-og.mjs  Genera public/og.png (imagen al compartir)
public/bandera-nicaragua.svg  Bandera oficial (Wikimedia Commons, dominio público); bandera-cuadrada.svg y favicon.svg son su centro
```

### Agregar una calculadora nueva

1. Agrega la fórmula en `src/lib/nicaragua.ts` y su prueba en `tests/`.
2. Crea la página en `src/pages/` (copia una existente como base).
3. Agrégala a `CALCULADORAS` en `src/data/sitio.ts`: aparece sola en el menú, el inicio y el sitemap.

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
