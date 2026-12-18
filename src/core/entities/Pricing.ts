// ============================================================
// src/core/entities/Pricing.ts
//
// Precio de un producto según el país de quien lo mira.
//   • Argentina → pesos (products.price_ars).
//   • Cualquier otro país → dólares: Precio Global Base (products.price_usd) ×
//     multiplicador del GRUPO del país, redondeado al entero más cercano
//     (mínimo 1 USD). Los países sin grupo y los desconocidos pagan el 100%.
//
// Los grupos y sus países son configuración (tablas pricing_tiers y
// pricing_tier_countries), no código. Funciones puras, sin I/O.
// El monto que se COBRA se resuelve siempre en el servidor con esta misma
// función, nunca con un valor enviado por el navegador.
// ============================================================

export type Currency = "ARS" | "USD";

/** ISO 3166-1 alfa-2 en mayúsculas ("AR", "MX", "ES"...). */
export type CountryCode = string;

export const ARGENTINA: CountryCode = "AR";

/** Códigos que las redes de entrega usan para decir "no sé": no son países. */
const NOT_A_COUNTRY = new Set(["XX", "ZZ"]);

/**
 * Normaliza lo que llega de un encabezado: "ar" → "AR". Devuelve null si no es
 * un código de dos letras (ej. "T1" de Tor, "XX" desconocido, "ARG", "").
 */
export function normalizeCountryCode(
  raw: string | null | undefined,
): CountryCode | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  return NOT_A_COUNTRY.has(code) ? null : code;
}

export interface PricingTier {
  code: string;
  /** Porcentaje sobre el Precio Global Base: 1 = 100%, 0.75 = 75%. */
  multiplier: number;
  /** El grupo para países sin grupo propio y desconocidos. Hay uno solo. */
  isDefault: boolean;
}

export interface PricingConfig {
  tiers: PricingTier[];
  /** País → código de grupo. */
  countryTiers: Record<CountryCode, string>;
}

/** "tier": grupo con descuento · "default": precio global · "argentina": pesos. */
export type PriceSource = "argentina" | "tier" | "default";

export interface ProductPrice {
  amount: number;
  currency: Currency;
  source: PriceSource;
  /** Código del grupo CON DESCUENTO aplicado; null si se cobró precio global o pesos. */
  tierCode: string | null;
  /** País usado para fijar el precio (null si no se pudo detectar). */
  countryCode: CountryCode | null;
}

/** Base × porcentaje, al entero más cercano, nunca menos de 1 USD. */
export function roundUsd(base: number, multiplier: number): number {
  // toFixed(6) quita el ruido de coma flotante (49.50000000000001 → 49.5).
  const raw = Number((base * multiplier).toFixed(6));
  return Math.max(1, Math.round(raw));
}

export function resolveProductPrice(input: {
  priceArs: number;
  priceUsd: number;
  country: CountryCode | null | undefined;
  config: PricingConfig;
}): ProductPrice {
  const country = normalizeCountryCode(input.country);

  if (country === ARGENTINA) {
    return {
      amount: input.priceArs,
      currency: "ARS",
      source: "argentina",
      tierCode: null,
      countryCode: country,
    };
  }

  const defaultTier = input.config.tiers.find((t) => t.isDefault) ?? null;
  const mappedCode = country ? input.config.countryTiers[country] : undefined;
  const mapped = mappedCode
    ? (input.config.tiers.find((t) => t.code === mappedCode) ?? null)
    : null;

  // Si la configuración está incompleta (sin grupo predeterminado) se cobra el
  // 100%: ante la duda nunca se regala un descuento.
  const applied = mapped ?? defaultTier;
  const multiplier = applied?.multiplier ?? 1;
  const discounted = mapped !== null && !mapped.isDefault;

  return {
    amount: roundUsd(input.priceUsd, multiplier),
    currency: "USD",
    source: discounted ? "tier" : "default",
    tierCode: discounted && mapped ? mapped.code : null,
    countryCode: country,
  };
}
