// ============================================================
// src/application/use-cases/create-paypal-checkout/CreatePayPalCheckoutUseCase.ts
//
// Inicia una compra con PayPal (compradoras de FUERA de Argentina).
//
// El monto NUNCA viene del navegador: se calcula acá, en el servidor, con el
// precio del producto y el país detectado por la red de entrega.
// Si ya tiene acceso vigente, no se cobra de nuevo (se bloquea ANTES de cobrar).
// ============================================================

import type { IProductRepository } from "@/core/repositories/IProductRepository";
import type { IPricingConfigRepository } from "@/core/repositories/IPricingConfigRepository";
import type { IAccessRepository } from "@/core/repositories/IAccessRepository";
import type { IPaymentRepository } from "@/core/repositories/IPaymentRepository";
import type { IPayPalGateway } from "@/core/services/IPayPalGateway";
import { resolveProductPrice } from "@/core/entities/Pricing";
import type { CreatePayPalCheckoutInput } from "./CreatePayPalCheckoutUseCase.input.dto";
import type { CreatePayPalCheckoutOutput } from "./CreatePayPalCheckoutUseCase.output.dto";

export class CreatePayPalCheckoutUseCase {
  constructor(
    private readonly productRepository: IProductRepository,
    private readonly pricingConfigRepository: IPricingConfigRepository,
    private readonly accessRepository: IAccessRepository,
    private readonly paymentRepository: IPaymentRepository,
    private readonly gateway: IPayPalGateway,
  ) {}

  async execute(
    input: CreatePayPalCheckoutInput,
  ): Promise<CreatePayPalCheckoutOutput> {
    // 1. El producto existe y está a la venta.
    const [product] = await this.productRepository.findByIds([input.productId]);
    if (!product || !product.isActive) {
      return { outcome: "product_unavailable" };
    }

    // 2. Precio del servidor para el país detectado.
    const config = await this.pricingConfigRepository.getPricingConfig();
    const price = resolveProductPrice({
      priceArs: product.priceArs,
      priceUsd: product.priceUsd,
      country: input.country,
      config,
    });

    // PayPal cobra en dólares: Argentina paga en pesos por otro medio.
    if (price.currency !== "USD") {
      return { outcome: "not_available_in_country" };
    }

    // 3. Ya lo tiene: no se cobra dos veces.
    const expiresAt = await this.accessRepository.findActiveAccessExpiry(
      input.studentId,
      product.id,
    );
    if (expiresAt) {
      return { outcome: "already_active", expiresAt };
    }

    // 4. Orden + pago pendientes (con el precio y el grupo usados, para auditar).
    const payment = await this.paymentRepository.createPendingPayment({
      studentId: input.studentId,
      productId: product.id,
      method: "paypal",
      amount: price.amount,
      currency: "USD",
      priceCountry: price.countryCode,
      priceTier: price.tierCode,
    });

    // 5. Orden en PayPal.
    try {
      const created = await this.gateway.createOrder({
        referenceId: payment.orderId,
        amount: price.amount,
        currency: "USD",
        description: product.name,
        returnUrl: `${input.siteUrl}/comprar/${product.slug}/gracias`,
        cancelUrl: `${input.siteUrl}/comprar/${product.slug}?cancelado=1`,
        idempotencyKey: payment.paymentId,
      });

      await this.paymentRepository.attachExternalId(
        payment.paymentId,
        created.orderId,
      );

      return {
        outcome: "created",
        approvalUrl: created.approvalUrl,
        paymentId: payment.paymentId,
      };
    } catch (error) {
      console.error("[CreatePayPalCheckoutUseCase] PayPal falló:", error);
      await this.paymentRepository.markFailed(payment.paymentId, {
        externalStatus: "create_failed",
        reviewReason: null,
      });
      return { outcome: "gateway_error" };
    }
  }
}
