// Genera public/og.png (1200x630), la imagen que se ve al compartir en redes.
// Uso: node scripts/generar-og.mjs  (requiere sharp, que viene con Astro)
import sharp from 'sharp';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F6F8FB"/>
  <rect x="64" y="64" width="1072" height="502" rx="28" fill="#FFFFFF" stroke="#E3E7EE" stroke-width="2"/>
  <rect x="120" y="120" width="72" height="72" rx="20" fill="#FF5722"/>
  <path d="M138 138h36v10h-13v30h-10v-30h-13z" fill="#fff"/>
  <text x="214" y="152" font-family="Nunito, Segoe UI, Arial, sans-serif" font-size="30" font-weight="800" fill="#0E1016">Calculadoras Tofen</text>
  <text x="214" y="186" font-family="Nunito, Segoe UI, Arial, sans-serif" font-size="22" fill="#6B7280">Nicaragua</text>
  <text x="120" y="320" font-family="Nunito, Segoe UI, Arial, sans-serif" font-size="64" font-weight="800" fill="#0E1016" letter-spacing="-1.5">Salario neto, INSS, IR</text>
  <text x="120" y="398" font-family="Nunito, Segoe UI, Arial, sans-serif" font-size="64" font-weight="800" fill="#0E1016" letter-spacing="-1.5">y aguinaldo<tspan fill="#FE853A">.</tspan></text>
  <text x="120" y="470" font-family="Nunito, Segoe UI, Arial, sans-serif" font-size="28" fill="#6B7280">Calculadoras gratis, claras y con la ley vigente.</text>
  <rect x="120" y="500" width="120" height="6" rx="3" fill="#FE853A"/>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og.png');
console.log('Listo: public/og.png');
