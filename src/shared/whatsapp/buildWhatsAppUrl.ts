// ============================================================
// src/shared/whatsapp/buildWhatsAppUrl.ts
//
// Arma el enlace https://wa.me/<número>?text=<mensaje> a partir de un número
// escrito de cualquier forma ("+54 9 11 4439-6843" → 5491144396843).
// Devuelve null si no hay un número utilizable: la interfaz muestra entonces
// un texto sin botón, en vez de un enlace roto.
// ============================================================

export function buildWhatsAppUrl(
  rawNumber: string | undefined | null,
  message: string,
): string | null {
  const digits = (rawNumber ?? "").replace(/\D/g, "");
  // E.164: hasta 15 dígitos. Menos de 8 no es un número real.
  if (digits.length < 8 || digits.length > 15) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
