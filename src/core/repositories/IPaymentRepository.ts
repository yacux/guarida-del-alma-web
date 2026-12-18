// ============================================================
// src/core/repositories/IPaymentRepository.ts
//
// Órdenes y pagos. Se escriben SOLO desde el servidor (service role): las
// alumnas no tienen permiso de escritura sobre estas tablas.
//
// Marcar un pago como 'completed' dispara en la base fn_on_payment_completed,
// que otorga o renueva el acceso con la regla única fn_grant_product_access.
// ============================================================

import type {
  ClerkUserId,
  PaymentMethod,
  PaymentStatus,
  UUID,
} from "../entities/shared";
import type { CountryCode, Currency } from "../entities/Pricing";

export interface PaymentRecord {
  paymentId: UUID;
  orderId: UUID;
  studentId: ClerkUserId;
  productId: UUID;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: string;
  externalId: string | null;
  /** País con el que se fijó el precio. */
  priceCountry: CountryCode | null;
  /** Grupo CON DESCUENTO aplicado; null si se cobró el precio global o pesos. */
  priceTier: string | null;
  /** NULL = sin observaciones. Con valor, el pago requiere revisión de Hebe. */
  reviewReason: string | null;
}

export interface CreatePendingPaymentInput {
  studentId: ClerkUserId;
  productId: UUID;
  method: PaymentMethod;
  amount: number;
  currency: Currency;
  priceCountry: CountryCode | null;
  priceTier: string | null;
}

export interface IPaymentRepository {
  /** Crea la orden (pendiente de pago) y su pago (pendiente). */
  createPendingPayment(
    input: CreatePendingPaymentInput,
  ): Promise<PaymentRecord>;

  /** Guarda el id del pago en la pasarela (ej. el id de la orden de PayPal). */
  attachExternalId(paymentId: UUID, externalId: string): Promise<void>;

  findByExternalId(
    method: PaymentMethod,
    externalId: string,
  ): Promise<PaymentRecord | null>;

  /**
   * Marca el pago como completado (solo si seguía pendiente: es idempotente).
   * El trigger de la base otorga el acceso; si no pudo (ej. ya tenía acceso
   * vigente) deja la marca de revisión. Devuelve el estado final.
   */
  markCompleted(
    paymentId: UUID,
    details: {
      externalStatus: string;
      payload: unknown;
      reviewReason: string | null;
    },
  ): Promise<PaymentRecord>;

  /** Marca el pago como fallido y cancela su orden. */
  markFailed(
    paymentId: UUID,
    details: {
      externalStatus: string;
      payload?: unknown;
      reviewReason: string | null;
    },
  ): Promise<void>;

  /** Deja una marca para que Hebe revise el pago. No cambia el estado. */
  flagForReview(paymentId: UUID, reason: string): Promise<void>;
}
