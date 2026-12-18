// src/shared/geo/countryName.ts
// "MX" → "México" (para decir con qué país se calculó el precio).
export function countryName(code: string | null | undefined): string | null {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["es"], { type: "region" }).of(code) ?? null;
  } catch {
    return null;
  }
}
