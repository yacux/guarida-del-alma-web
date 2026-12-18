// ============================================================
// src/shared/pricing/formatPrice.ts
//
// Formato de precio para mostrar:
//   ARS → "$ 300.000"      USD → "US$ 45" / "US$ 45.50"
// Se antepone "US$" para no confundir los dólares con los pesos, que también
// usan "$". Sin decimales si el monto es entero.
// ============================================================

import type { Currency } from "@/core/entities/Pricing";

export function formatPrice(amount: number, currency: Currency): string {
  const decimals = Number.isInteger(amount) ? 0 : 2;

  if (currency === "ARS") {
    const number = new Intl.NumberFormat("es-AR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
    return `$ ${number}`;
  }

  const number = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
  return `US$ ${number}`;
}
