// ============================================================
// src/infrastructure/adapters/createPayPalGateway.ts
//
// Arma el adaptador con las variables de entorno.
//   PAYPAL_ENV          "live" para cobrar de verdad; cualquier otro valor = pruebas (sandbox)
//   PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET   credenciales de la aplicación de PayPal
//   PAYPAL_WEBHOOK_ID   id del webhook configurado en el panel de PayPal
// ============================================================

import { PayPalAdapter } from "./PayPalAdapter";

const SANDBOX_URL = "https://api-m.sandbox.paypal.com";
const LIVE_URL = "https://api-m.paypal.com";

/** ¿Están cargadas las tres credenciales? Si no, el botón de PayPal no se muestra. */
export function isPayPalConfigured(): boolean {
  return Boolean(
    process.env.PAYPAL_CLIENT_ID &&
      process.env.PAYPAL_CLIENT_SECRET &&
      process.env.PAYPAL_WEBHOOK_ID,
  );
}

export function createPayPalGateway(): PayPalAdapter {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;

  if (!clientId || !clientSecret || !webhookId) {
    throw new Error(
      "Faltan PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET o PAYPAL_WEBHOOK_ID en el entorno.",
    );
  }

  return new PayPalAdapter({
    clientId,
    clientSecret,
    webhookId,
    baseUrl: process.env.PAYPAL_ENV === "live" ? LIVE_URL : SANDBOX_URL,
  });
}
