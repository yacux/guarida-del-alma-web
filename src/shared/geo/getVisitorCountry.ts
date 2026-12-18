// ============================================================
// src/shared/geo/getVisitorCountry.ts
//
// Solo para Server Components / Server Actions. Leer los encabezados hace que
// la página se renderice por visita (no se cachea un precio de un país para
// otro), que es justamente lo que se necesita.
// ============================================================

import { headers } from "next/headers";
import type { CountryCode } from "@/core/entities/Pricing";
import { resolveCountryFromHeaders } from "./resolveCountry";

export async function getVisitorCountry(): Promise<CountryCode | null> {
  const requestHeaders = await headers();
  return resolveCountryFromHeaders((name) => requestHeaders.get(name), {
    NODE_ENV: process.env.NODE_ENV,
    DEV_FORCE_COUNTRY: process.env.DEV_FORCE_COUNTRY,
  });
}
