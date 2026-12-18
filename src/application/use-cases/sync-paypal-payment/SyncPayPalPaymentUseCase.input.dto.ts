// src/application/use-cases/sync-paypal-payment/SyncPayPalPaymentUseCase.input.dto.ts

import type { ClerkUserId } from "@/core/entities/shared";

export interface SyncPayPalPaymentInput {
  /** Id de la orden en PayPal (el "token" de la URL de retorno / id del webhook). */
  paypalOrderId: string;
  /**
   * true  → cobrar la orden si ya fue aprobada (retorno de la compradora, o
   *         webhook de "orden aprobada").
   * false → solo sincronizar con el estado real de PayPal (webhooks de cobro).
   */
  capture: boolean;
  /** Si viene, el pago debe ser de esta alumna (pantalla de retorno). */
  expectedStudentId?: ClerkUserId;
}
