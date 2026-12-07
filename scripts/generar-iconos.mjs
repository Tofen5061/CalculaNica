// Genera los íconos del sitio a partir de public/favicon.svg (la bandera cuadrada).
// Uso: node scripts/generar-iconos.mjs  (requiere sharp, que viene con Astro)
//
// - favicon.ico (16, 32 y 48 px): lo piden Google y algunos navegadores en /favicon.ico.
//   Sin este archivo, Netlify muestra su propio ícono.
// - apple-touch-icon.png (180 px): ícono al guardar el sitio en la pantalla de inicio del iPhone.
// - icono-192.png e icono-512.png: para Android (site.webmanifest).
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';

const svg = readFileSync('public/favicon.svg');

/** Bandera a un tamaño dado; con esquinas redondeadas si se pide (igual que el logo). */
async function png(tam, redondeado) {
  let img = sharp(svg, { density: 600 }).resize(tam, tam);
  if (redondeado) {
    const r = Math.round(tam * 0.16);
    const mascara = Buffer.from(
      `<svg width="${tam}" height="${tam}"><rect width="${tam}" height="${tam}" rx="${r}" ry="${r}"/></svg>`,
    );
    img = img.composite([{ input: mascara, blend: 'dest-in' }]);
  }
  return img.png().toBuffer();
}

/** Arma un .ico que contiene varias imágenes PNG (formato que aceptan todos los navegadores). */
function ico(imagenes) {
  const cabecera = Buffer.alloc(6);
  cabecera.writeUInt16LE(0, 0); // reservado
  cabecera.writeUInt16LE(1, 2); // tipo: ícono
  cabecera.writeUInt16LE(imagenes.length, 4);
  const entradas = [];
  let desplazamiento = 6 + 16 * imagenes.length;
  for (const { tam, datos } of imagenes) {
    const e = Buffer.alloc(16);
    e.writeUInt8(tam >= 256 ? 0 : tam, 0); // ancho
    e.writeUInt8(tam >= 256 ? 0 : tam, 1); // alto
    e.writeUInt8(0, 2); // sin paleta
    e.writeUInt8(0, 3); // reservado
    e.writeUInt16LE(1, 4); // planos
    e.writeUInt16LE(32, 6); // bits por pixel
    e.writeUInt32LE(datos.length, 8);
    e.writeUInt32LE(desplazamiento, 12);
    desplazamiento += datos.length;
    entradas.push(e);
  }
  return Buffer.concat([cabecera, ...entradas, ...imagenes.map((i) => i.datos)]);
}

const tamIco = [16, 32, 48];
const imagenes = [];
for (const tam of tamIco) imagenes.push({ tam, datos: await png(tam, true) });
writeFileSync('public/favicon.ico', ico(imagenes));

// iOS redondea solo las esquinas: va cuadrado y sin transparencia.
writeFileSync('public/apple-touch-icon.png', await png(180, false));
writeFileSync('public/icono-192.png', await png(192, true));
writeFileSync('public/icono-512.png', await png(512, true));

console.log('Íconos generados en public/');
