// src/application/use-cases/create-paypal-checkout/CreatePayPalCheckoutUseCase.output.dto.ts

import type { ISODateString, UUID } from "@/core/entities/shared";

/**
 *  - created:                  hay que mandar a la compradora a approvalUrl.
 *  - already_active:           ya tiene acceso vigente: no se cobra de nuevo.
 *  - product_unavailable:      no existe o no está a la venta.
 *  - not_available_in_country: PayPal es para fuera de Argentina (allá se cobra en pesos).
 *  - gateway_error:            PayPal falló; la orden quedó marcada como fallida.
 */
export type CreatePayPalCheckoutOutput =
  | { outcome: "created"; approvalUrl: string; paymentId: UUID }
  | { outcome: "already_active"; expiresAt: ISODateString }
  | { outcome: "product_unavailable" }
  | { outcome: "not_available_in_country" }
  | { outcome: "gateway_error" };
