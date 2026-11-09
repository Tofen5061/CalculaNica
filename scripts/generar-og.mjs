// Genera public/og.png (1200x630), la imagen que se ve al compartir en redes.
// Uso: node scripts/generar-og.mjs  (requiere sharp, que viene con Astro)
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const logoTofen = readFileSync('public/tofen-logo.png').toString('base64');
const fuente = 'Nunito, Segoe UI, Arial, sans-serif';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F6F8FB"/>
  <!-- Franjas de la bandera arriba y abajo -->
  <rect width="1200" height="14" fill="#0067C6"/>
  <rect y="616" width="1200" height="14" fill="#0067C6"/>
  <rect x="64" y="64" width="1072" height="502" rx="28" fill="#FFFFFF" stroke="#E3E7EE" stroke-width="2"/>
  <clipPath id="c"><rect x="120" y="120" width="72" height="72" rx="18"/></clipPath>
  <g clip-path="url(#c)">
    <rect x="120" y="120" width="72" height="72" fill="#0067C6"/>
    <rect x="120" y="144" width="72" height="24" fill="#FFFFFF"/>
  </g>
  <rect x="144" y="150" width="24" height="4" rx="2" fill="#0067C6"/>
  <rect x="144" y="158" width="24" height="4" rx="2" fill="#0067C6"/>
  <text x="214" y="152" font-family="${fuente}" font-size="32" font-weight="800" fill="#0E1016">CalculaNica</text>
  <text x="214" y="186" font-family="${fuente}" font-size="22" fill="#6B7280">Calculadoras de Nicaragua</text>
  <text x="120" y="320" font-family="${fuente}" font-size="64" font-weight="800" fill="#0E1016" letter-spacing="-1.5">Salario neto, INSS, IR</text>
  <text x="120" y="398" font-family="${fuente}" font-size="64" font-weight="800" fill="#0E1016" letter-spacing="-1.5">y aguinaldo<tspan fill="#0067C6">.</tspan></text>
  <text x="120" y="462" font-family="${fuente}" font-size="28" fill="#6B7280">Gratis, claras y con la ley vigente.</text>
  <image x="120" y="494" width="32" height="32" xlink:href="data:image/png;base64,${logoTofen}"/>
  <text x="162" y="517" font-family="${fuente}" font-size="20" fill="#6B7280">Desarrollado por <tspan font-weight="800" fill="#0E1016">Tofen</tspan></text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og.png');
console.log('Listo: public/og.png');
