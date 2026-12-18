// ============================================================
// src/application/use-cases/sync-paypal-payment/SyncPayPalPaymentUseCase.ts
//
// Pone nuestro pago al día con PayPal. Lo usan dos caminos que pueden llegar en
// cualquier orden (y repetirse): la compradora al volver de PayPal, y los
// webhooks. Es IDEMPOTENTE: el segundo en llegar ve el pago ya completado.
//
// Regla de oro: el estado y el monto se leen de PayPal (nunca del contenido del
// webhook ni de lo que mande el navegador) y se comparan con NUESTRA orden.
// ============================================================

import type { IPaymentRepository } from "@/core/repositories/IPaymentRepository";
import type {
  IPayPalGateway,
  PayPalOrderState,
} from "@/core/services/IPayPalGateway";
import type { SyncPayPalPaymentInput } from "./SyncPayPalPaymentUseCase.input.dto";
import type { SyncPayPalPaymentOutput } from "./SyncPayPalPaymentUseCase.output.dto";

const AMOUNT_TOLERANCE = 0.005;

export class SyncPayPalPaymentUseCase {
  constructor(
    private readonly paymentRepository: IPaymentRepository,
    private readonly gateway: IPayPalGateway,
  ) {}

  async execute(
    input: SyncPayPalPaymentInput,
  ): Promise<SyncPayPalPaymentOutput> {
    // 1. Nuestro pago.
    const payment = await this.paymentRepository.findByExternalId(
      "paypal",
      input.paypalOrderId,
    );
    if (!payment) return { outcome: "not_found" };

    if (
      input.expectedStudentId &&
      payment.studentId !== input.expectedStudentId
    ) {
      return { outcome: "forbidden" };
    }

    // 2. Ya resuelto antes (el otro camino llegó primero).
    if (payment.status === "completed") {
      return { outcome: "completed", reviewReason: payment.reviewReason };
    }
    if (payment.status === "failed" || payment.status === "cancelled") {
      return { outcome: "failed" };
    }

    // 3. Estado real en PayPal.
    const state: PayPalOrderState = input.capture
      ? await this.gateway.captureOrder(input.paypalOrderId)
      : await this.gateway.getOrder(input.paypalOrderId);

    // 4. La orden de PayPal debe ser la nuestra.
    if (state.referenceId !== payment.orderId) {
      await this.paymentRepository.markFailed(payment.paymentId, {
        externalStatus: state.status,
        payload: state,
        reviewReason: "reference_mismatch",
      });
      return { outcome: "review", reason: "reference_mismatch" };
    }

    if (state.status === "VOIDED") {
      await this.paymentRepository.markFailed(payment.paymentId, {
        externalStatus: state.status,
        payload: state,
        reviewReason: null,
      });
      return { outcome: "failed" };
    }

    const capture = state.capture;
    if (!capture) return { outcome: "pending" };

    // 5. Cobro rechazado.
    if (["DECLINED", "FAILED"].includes(capture.status)) {
      await this.paymentRepository.markFailed(payment.paymentId, {
        externalStatus: capture.status,
        payload: state,
        reviewReason: null,
      });
      return { outcome: "failed" };
    }

    // Cobro en proceso (ej. verificación de PayPal): se espera el webhook.
    if (capture.status !== "COMPLETED") return { outcome: "pending" };

    // 6. Cobrado: el monto y la moneda deben ser EXACTAMENTE los de nuestra orden.
    const sameCurrency = capture.currency === payment.currency;
    const sameAmount =
      Math.abs(capture.amount - payment.amount) < AMOUNT_TOLERANCE;
    if (!sameCurrency || !sameAmount) {
      // El dinero ya se movió pero no coincide: NO se otorga el acceso.
      await this.paymentRepository.markFailed(payment.paymentId, {
        externalStatus: capture.status,
        payload: state,
        reviewReason: "amount_mismatch",
      });
      return { outcome: "review", reason: "amount_mismatch" };
    }

    // 7. Coherencia del país: si se aplicó un descuento por grupo, el país de la
    // cuenta de PayPal debería coincidir con el que fijó el precio. Si no, el
    // acceso se otorga igual (puede ser alguien que viaja) pero Hebe lo revisa.
    const countryMismatch =
      payment.priceTier !== null &&
      state.payerCountry !== null &&
      payment.priceCountry !== null &&
      state.payerCountry.toUpperCase() !== payment.priceCountry;

    const completed = await this.paymentRepository.markCompleted(
      payment.paymentId,
      {
        externalStatus: capture.status,
        payload: state,
        reviewReason: countryMismatch ? "country_mismatch" : null,
      },
    );

    return { outcome: "completed", reviewReason: completed.reviewReason };
  }
}
