// Genera public/og.png (1200x630), la imagen que se ve al compartir en redes.
// Uso: node scripts/generar-og.mjs  (requiere sharp, que viene con Astro)
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

// Isotipo Spark de la marca Tofen (copiado de C:\Proyectos\TofenMarca\sello\tofen-sello.svg)
const logoTofen = readFileSync('public/tofen-isotipo.svg').toString('base64');
const bandera = readFileSync('public/bandera-cuadrada.svg').toString('base64');
const fuente = 'Nunito, Segoe UI, Arial, sans-serif';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F6F8FB"/>
  <!-- Franjas de la bandera arriba y abajo -->
  <rect width="1200" height="14" fill="#0067C6"/>
  <rect y="616" width="1200" height="14" fill="#0067C6"/>
  <rect x="64" y="64" width="1072" height="502" rx="28" fill="#FFFFFF" stroke="#E3E7EE" stroke-width="2"/>
  <!-- Bandera oficial de Nicaragua, recorte cuadrado (public/bandera-cuadrada.svg) -->
  <clipPath id="esq"><rect x="120" y="120" width="72" height="72" rx="18"/></clipPath>
  <image x="120" y="120" width="72" height="72" clip-path="url(#esq)" xlink:href="data:image/svg+xml;base64,${bandera}"/>
  <rect x="120" y="120" width="72" height="72" rx="18" fill="none" stroke="#E3E7EE" stroke-width="2"/>
  <text x="214" y="152" font-family="${fuente}" font-size="32" font-weight="800" fill="#0E1016">CalculaNica</text>
  <g transform="translate(410 126) scale(1.25)" fill="none" stroke="#0067C6" stroke-width="1.6" stroke-linecap="round">
    <rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="4" rx="1"/>
    <path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17h.01M12 17h.01M15.5 17h.01" stroke-width="2.2"/>
  </g>
  <text x="214" y="186" font-family="${fuente}" font-size="22" fill="#6B7280">Calculadoras de Nicaragua</text>
  <text x="120" y="320" font-family="${fuente}" font-size="64" font-weight="800" fill="#0E1016" letter-spacing="-1.5">Salario neto, INSS, IR</text>
  <text x="120" y="398" font-family="${fuente}" font-size="64" font-weight="800" fill="#0E1016" letter-spacing="-1.5">y aguinaldo<tspan fill="#0067C6">.</tspan></text>
  <text x="120" y="462" font-family="${fuente}" font-size="28" fill="#6B7280">Gratis, claras y con la ley vigente.</text>
  <image x="120" y="494" width="32" height="32" xlink:href="data:image/svg+xml;base64,${logoTofen}"/>
  <text x="162" y="517" font-family="${fuente}" font-size="20" fill="#6B7280">Desarrollado por <tspan font-weight="800" fill="#0E1016">Tofen</tspan></text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og.png');
console.log('Listo: public/og.png');
