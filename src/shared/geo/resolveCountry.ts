// ============================================================
// src/shared/geo/resolveCountry.ts
//
// País de quien visita, a partir de los encabezados que agrega la red de
// entrega (Vercel: x-vercel-ip-country; Cloudflare: cf-ipcountry).
// Función pura: se prueba sin Next.
//
//   • En producción SOLO se confía en esos encabezados.
//   • En desarrollo local no existen: se puede forzar un país con la variable
//     DEV_FORCE_COUNTRY (ej. DEV_FORCE_COUNTRY=MX). Esa variable se IGNORA en
//     producción, para que nadie pueda cambiar su precio.
//   • Sin dato (VPN anónima, red desconocida) → null → precio por defecto en USD.
// ============================================================

import { normalizeCountryCode, type CountryCode } from "@/core/entities/Pricing";

export function resolveCountryFromHeaders(
  getHeader: (name: string) => string | null,
  env: { NODE_ENV?: string; DEV_FORCE_COUNTRY?: string },
): CountryCode | null {
  if (env.NODE_ENV !== "production") {
    const forced = normalizeCountryCode(env.DEV_FORCE_COUNTRY);
    if (forced) return forced;
  }

  return (
    normalizeCountryCode(getHeader("x-vercel-ip-country")) ??
    normalizeCountryCode(getHeader("cf-ipcountry"))
  );
}
