// ============================================================
// src/shared/checkout/availablePaymentMethods.ts
//
// Qué medios de pago se ofrecen según el país:
//   Argentina        → Mercado Pago (cuando esté activo) + WhatsApp
//   Resto del mundo  → PayPal (si está configurado) + WhatsApp
// WhatsApp (pago manual: transferencia + asignación de Hebe) siempre está.
// ============================================================

import { ARGENTINA, normalizeCountryCode } from "@/core/entities/Pricing";

export interface PaymentMethodsAvailability {
  paypal: boolean;
  /** "soon": en Argentina, pero todavía no está activo. "hidden": no aplica. */
  mercadopago: "enabled" | "soon" | "hidden";
  whatsapp: true;
}

export function availablePaymentMethods(input: {
  country: string | null | undefined;
  paypalConfigured: boolean;
  mercadopagoConfigured: boolean;
}): PaymentMethodsAvailability {
  const isArgentina = normalizeCountryCode(input.country) === ARGENTINA;

  if (isArgentina) {
    return {
      paypal: false,
      mercadopago: input.mercadopagoConfigured ? "enabled" : "soon",
      whatsapp: true,
    };
  }

  return {
    paypal: input.paypalConfigured,
    mercadopago: "hidden",
    whatsapp: true,
  };
}
