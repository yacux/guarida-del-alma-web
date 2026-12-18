// ============================================================
// src/infrastructure/repositories/supabase-payment.repository.ts
//
// Órdenes y pagos. Usar SIEMPRE con el cliente de service role (las alumnas no
// pueden escribir estas tablas). Marcar un pago como 'completed' dispara el
// trigger fn_on_payment_completed, que otorga el acceso.
// ============================================================

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CreatePendingPaymentInput,
  IPaymentRepository,
  PaymentRecord,
} from "@/core/repositories/IPaymentRepository";
import type {
  PaymentMethod,
  PaymentStatus,
  UUID,
} from "@/core/entities/shared";

interface PaymentRow {
  id: string;
  order_id: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number | string;
  currency: string;
  external_id: string | null;
  review_reason: string | null;
}

interface OrderRow {
  id: string;
  student_id: string;
  product_id: string;
  price_country: string | null;
  price_tier: string | null;
}

export class SupabasePaymentRepository implements IPaymentRepository {
  constructor(private readonly client: SupabaseClient) {}

  async createPendingPayment(
    input: CreatePendingPaymentInput,
  ): Promise<PaymentRecord> {
    const { data: order, error: orderError } = await this.client
      .from("orders")
      .insert({
        student_id: input.studentId,
        product_id: input.productId,
        amount: input.amount,
        currency: input.currency,
        price_country: input.priceCountry,
        price_tier: input.priceTier,
      })
      .select("id, student_id, product_id, price_country, price_tier")
      .single();

    if (orderError) {
      throw new Error(
        `[PaymentRepository.createPendingPayment] orden: ${orderError.message}`,
      );
    }

    const { data: payment, error: paymentError } = await this.client
      .from("payments")
      .insert({
        order_id: (order as OrderRow).id,
        method: input.method,
        status: "pending",
        amount: input.amount,
        currency: input.currency,
      })
      .select(
        "id, order_id, method, status, amount, currency, external_id, review_reason",
      )
      .single();

    if (paymentError) {
      // Compensación: no dejar una orden huérfana sin su pago.
      await this.client
        .from("orders")
        .delete()
        .eq("id", (order as OrderRow).id);
      throw new Error(
        `[PaymentRepository.createPendingPayment] pago: ${paymentError.message}`,
      );
    }

    return this.toRecord(payment as PaymentRow, order as OrderRow);
  }

  async attachExternalId(paymentId: UUID, externalId: string): Promise<void> {
    const { error } = await this.client
      .from("payments")
      .update({ external_id: externalId })
      .eq("id", paymentId);

    if (error) {
      throw new Error(`[PaymentRepository.attachExternalId] ${error.message}`);
    }
  }

  async findByExternalId(
    method: PaymentMethod,
    externalId: string,
  ): Promise<PaymentRecord | null> {
    const { data, error } = await this.client
      .from("payments")
      .select(
        "id, order_id, method, status, amount, currency, external_id, review_reason",
      )
      .eq("method", method)
      .eq("external_id", externalId)
      .maybeSingle();

    if (error) {
      throw new Error(`[PaymentRepository.findByExternalId] ${error.message}`);
    }
    if (!data) return null;

    return this.withOrder(data as PaymentRow);
  }

  async markCompleted(
    paymentId: UUID,
    details: {
      externalStatus: string;
      payload: unknown;
      reviewReason: string | null;
    },
  ): Promise<PaymentRecord> {
    // Solo si seguía pendiente: si el otro camino (retorno / webhook) ya lo
    // completó, no pasa nada (el trigger tampoco se dispara dos veces).
    const update: Record<string, unknown> = {
      status: "completed",
      external_status: details.externalStatus,
      webhook_payload: details.payload,
    };
    // Solo si hay marca propia: si no, no se pisa la que deje el trigger.
    if (details.reviewReason) update.review_reason = details.reviewReason;

    const { error } = await this.client
      .from("payments")
      .update(update)
      .eq("id", paymentId)
      .in("status", ["pending", "awaiting_approval"]);

    if (error) {
      throw new Error(`[PaymentRepository.markCompleted] ${error.message}`);
    }

    // Se vuelve a leer: el trigger puede haber dejado una marca de revisión.
    const { data, error: readError } = await this.client
      .from("payments")
      .select(
        "id, order_id, method, status, amount, currency, external_id, review_reason",
      )
      .eq("id", paymentId)
      .single();

    if (readError) {
      throw new Error(
        `[PaymentRepository.markCompleted] lectura: ${readError.message}`,
      );
    }
    return this.withOrder(data as PaymentRow);
  }

  async markFailed(
    paymentId: UUID,
    details: {
      externalStatus: string;
      payload?: unknown;
      reviewReason: string | null;
    },
  ): Promise<void> {
    const { data, error } = await this.client
      .from("payments")
      .update({
        status: "failed",
        external_status: details.externalStatus,
        webhook_payload: details.payload ?? null,
        review_reason: details.reviewReason,
      })
      .eq("id", paymentId)
      .in("status", ["pending", "awaiting_approval"])
      .select("order_id")
      .maybeSingle();

    if (error) {
      throw new Error(`[PaymentRepository.markFailed] ${error.message}`);
    }
    if (!data) return; // ya estaba resuelto: no se toca la orden

    const { error: orderError } = await this.client
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", (data as { order_id: string }).order_id)
      .eq("status", "pending_payment");

    if (orderError) {
      throw new Error(
        `[PaymentRepository.markFailed] orden: ${orderError.message}`,
      );
    }
  }

  async flagForReview(paymentId: UUID, reason: string): Promise<void> {
    const { error } = await this.client
      .from("payments")
      .update({ review_reason: reason })
      .eq("id", paymentId);

    if (error) {
      throw new Error(`[PaymentRepository.flagForReview] ${error.message}`);
    }
  }

  // ── Internos ───────────────────────────────────────────────

  private async withOrder(payment: PaymentRow): Promise<PaymentRecord> {
    const { data: order, error } = await this.client
      .from("orders")
      .select("id, student_id, product_id, price_country, price_tier")
      .eq("id", payment.order_id)
      .single();

    if (error) {
      throw new Error(`[PaymentRepository] orden del pago: ${error.message}`);
    }
    return this.toRecord(payment, order as OrderRow);
  }

  private toRecord(payment: PaymentRow, order: OrderRow): PaymentRecord {
    return {
      paymentId: payment.id,
      orderId: payment.order_id,
      studentId: order.student_id,
      productId: order.product_id,
      method: payment.method,
      status: payment.status,
      amount: Number(payment.amount),
      currency: payment.currency,
      externalId: payment.external_id,
      priceCountry: order.price_country,
      priceTier: order.price_tier,
      reviewReason: payment.review_reason,
    };
  }
}
