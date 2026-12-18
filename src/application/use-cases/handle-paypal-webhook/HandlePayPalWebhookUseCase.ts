// ============================================================
// src/application/use-cases/handle-paypal-webhook/HandlePayPalWebhookUseCase.ts
//
// Webhooks de PayPal. Sirven de RESPALDO del retorno de la compradora: si cierra
// la pestaña después de aprobar, el cobro igual se completa.
//
//   1. Se verifica la firma con PayPal. Sin firma válida no se hace NADA.
//   2. El contenido del webhook solo indica DE QUÉ ORDEN se habla; el estado
//      real se consulta a PayPal (SyncPayPalPaymentUseCase).
//   3. Reembolsos y contracargos: solo se MARCAN para revisión. Nunca se
//      revoca un acceso automáticamente (decisión de negocio: lo maneja Hebe).
// ============================================================

import type { IPaymentRepository } from "@/core/repositories/IPaymentRepository";
import type { IPayPalGateway } from "@/core/services/IPayPalGateway";
import type { SyncPayPalPaymentUseCase } from "../sync-paypal-payment/SyncPayPalPaymentUseCase";

export interface HandlePayPalWebhookInput {
  headers: Record<string, string | null>;
  rawBody: string;
}

export type HandlePayPalWebhookOutput =
  | { status: "processed" }
  | { status: "ignored" }
  | { status: "not_found" }
  | { status: "invalid_signature" }
  | { status: "bad_payload" };

interface PayPalEvent {
  event_type?: string;
  resource?: {
    id?: string;
    supplementary_data?: { related_ids?: { order_id?: string } };
  };
}

export class HandlePayPalWebhookUseCase {
  constructor(
    private readonly gateway: IPayPalGateway,
    private readonly syncUseCase: SyncPayPalPaymentUseCase,
    private readonly paymentRepository: IPaymentRepository,
  ) {}

  async execute(
    input: HandlePayPalWebhookInput,
  ): Promise<HandlePayPalWebhookOutput> {
    const valid = await this.gateway.verifyWebhook(input);
    if (!valid) return { status: "invalid_signature" };

    let event: PayPalEvent;
    try {
      event = JSON.parse(input.rawBody) as PayPalEvent;
    } catch {
      return { status: "bad_payload" };
    }

    const type = event.event_type ?? "";
    const orderIdFromCapture =
      event.resource?.supplementary_data?.related_ids?.order_id;

    switch (type) {
      // La compradora aprobó: hay que cobrar (por si no volvió al sitio).
      case "CHECKOUT.ORDER.APPROVED": {
        const orderId = event.resource?.id;
        if (!orderId) return { status: "bad_payload" };
        return this.sync(orderId, true);
      }

      // Estado del cobro: se sincroniza con lo que dice PayPal.
      case "PAYMENT.CAPTURE.COMPLETED":
      case "PAYMENT.CAPTURE.PENDING":
      case "PAYMENT.CAPTURE.DENIED": {
        if (!orderIdFromCapture) return { status: "bad_payload" };
        return this.sync(orderIdFromCapture, false);
      }

      // Reembolso / contracargo: solo se marca. Nunca se revoca solo.
      case "PAYMENT.CAPTURE.REFUNDED":
      case "PAYMENT.CAPTURE.REVERSED": {
        if (!orderIdFromCapture) return { status: "bad_payload" };
        const payment = await this.paymentRepository.findByExternalId(
          "paypal",
          orderIdFromCapture,
        );
        if (!payment) return { status: "not_found" };
        await this.paymentRepository.flagForReview(
          payment.paymentId,
          type === "PAYMENT.CAPTURE.REFUNDED" ? "refunded" : "reversed",
        );
        return { status: "processed" };
      }

      default:
        return { status: "ignored" };
    }
  }

  private async sync(
    paypalOrderId: string,
    capture: boolean,
  ): Promise<HandlePayPalWebhookOutput> {
    const result = await this.syncUseCase.execute({ paypalOrderId, capture });
    return result.outcome === "not_found"
      ? { status: "not_found" }
      : { status: "processed" };
  }
}
