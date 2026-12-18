// ============================================================
// src/core/services/IPayPalGateway.ts
//
// Contrato de integración con PayPal (sistema externo). El caso de uso no sabe
// que existe PayPal: solo pide crear un cobro, consultarlo y capturarlo.
// ============================================================

export interface PayPalCreatedOrder {
  /** Id de la orden en PayPal. */
  orderId: string;
  /** Dirección a la que hay que mandar a la compradora para que apruebe el pago. */
  approvalUrl: string;
}

/** Estado de una orden de PayPal, ya normalizado. */
export interface PayPalOrderState {
  orderId: string;
  /** CREATED, PAYER_ACTION_REQUIRED, APPROVED, VOIDED, COMPLETED... */
  status: string;
  /** Nuestro id de orden (se envía como reference_id / custom_id). */
  referenceId: string | null;
  /** Captura del cobro, si ya hubo una. */
  capture: {
    id: string;
    /** COMPLETED, PENDING, DECLINED, FAILED... */
    status: string;
    amount: number;
    currency: string;
  } | null;
  /** País de la cuenta de PayPal de quien paga (ISO), si PayPal lo informa. */
  payerCountry: string | null;
}

export interface IPayPalGateway {
  createOrder(input: {
    /** Nuestro id de orden: vuelve en reference_id y custom_id. */
    referenceId: string;
    amount: number;
    currency: "USD";
    description: string;
    returnUrl: string;
    cancelUrl: string;
    /** Clave de idempotencia: reintentar con la misma no duplica la orden. */
    idempotencyKey: string;
  }): Promise<PayPalCreatedOrder>;

  /** Estado actual de la orden (fuente de verdad: PayPal, no el webhook). */
  getOrder(orderId: string): Promise<PayPalOrderState>;

  /**
   * Cobra una orden ya aprobada por la compradora. Si ya estaba capturada, o
   * todavía no fue aprobada, devuelve el estado actual sin fallar.
   */
  captureOrder(orderId: string): Promise<PayPalOrderState>;

  /** Verifica con PayPal que el webhook es auténtico. */
  verifyWebhook(input: {
    headers: Record<string, string | null>;
    rawBody: string;
  }): Promise<boolean>;
}
