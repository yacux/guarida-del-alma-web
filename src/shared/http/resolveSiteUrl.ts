// ============================================================
// src/shared/http/resolveSiteUrl.ts
//
// Dirección pública del sitio (sin barra final), para las URLs a las que PayPal
// devuelve a la compradora. Prioridad: NEXT_PUBLIC_SITE_URL; si no, el host de
// la petición (sirve con ngrok y con los despliegues de prueba de Vercel).
// Función pura: se prueba sin Next.
// ============================================================

export function resolveSiteUrl(
  getHeader: (name: string) => string | null,
  env: { NEXT_PUBLIC_SITE_URL?: string },
): string | null {
  const fromEnv = env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (fromEnv) return fromEnv;

  const host = getHeader("x-forwarded-host") ?? getHeader("host");
  if (!host) return null;

  const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const proto = getHeader("x-forwarded-proto") ?? (isLocal ? "http" : "https");
  return `${proto}://${host}`;
}
