// Ayudantes pequeños para los scripts de las calculadoras (solo navegador).

/** Pone texto en el elemento marcado con data-r="clave". */
export function poner(clave: string, texto: string): void {
  const el = document.querySelector(`[data-r="${clave}"]`);
  if (el) el.textContent = texto;
}

/** Lee un monto aunque tenga comas o espacios: "15,000" -> 15000. */
export function leerMonto(texto: string): number {
  const n = parseFloat(texto.replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

/** Da formato con comas al salir del campo: 15000 -> 15,000. */
export function formatoAlSalir(entrada: HTMLInputElement): void {
  entrada.addEventListener('blur', () => {
    const n = leerMonto(entrada.value);
    if (n > 0) entrada.value = n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  });
}

/** Fecha de hoy como "AAAA-MM-DD" (hora local). */
export function hoyISO(): string {
  const h = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${h.getFullYear()}-${p(h.getMonth() + 1)}-${p(h.getDate())}`;
}

/** Número con hasta 2 decimales: 20, 12.5 */
export function numero(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}
