// ============================================================
// src/app/comprar/[slug]/_actions/start-paypal-checkout.action.ts
// ============================================================
"use server";

import { auth } from "@clerk/nextjs/server";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { createSupabaseServiceRoleClient } from "@/infrastructure/config/supabaseServiceRoleClient";
import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { SupabasePricingConfigRepository } from "@/infrastructure/repositories/supabase-pricing-config.repository";
import { SupabaseAccessRepository } from "@/infrastructure/repositories/supabase-access.repository";
import { SupabasePaymentRepository } from "@/infrastructure/repositories/supabase-payment.repository";
import {
  createPayPalGateway,
  isPayPalConfigured,
} from "@/infrastructure/adapters/createPayPalGateway";
import { CreatePayPalCheckoutUseCase } from "@/application/use-cases/create-paypal-checkout/CreatePayPalCheckoutUseCase";
import type { CreatePayPalCheckoutOutput } from "@/application/use-cases/create-paypal-checkout/CreatePayPalCheckoutUseCase.output.dto";
import { getVisitorCountry } from "@/shared/geo/getVisitorCountry";
import { getSiteUrl } from "@/shared/http/getSiteUrl";
import type { UUID } from "@/core/entities/shared";

type ActionResult =
  | CreatePayPalCheckoutOutput
  | { outcome: "unauthenticated" }
  | { outcome: "unexpected_error" };

/**
 * Inicia el pago con PayPal. Del navegador solo llega el id del producto:
 * el precio, el país y la alumna se resuelven acá, en el servidor.
 */
export async function startPayPalCheckoutAction(params: {
  productId: UUID;
}): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) return { outcome: "unauthenticated" };

  if (!isPayPalConfigured()) return { outcome: "unexpected_error" };

  try {
    const siteUrl = await getSiteUrl();
    if (!siteUrl) return { outcome: "unexpected_error" };

    const userClient = await createSupabaseServerClient();
    // Órdenes y pagos se escriben con service role (las alumnas no pueden).
    const serviceClient = createSupabaseServiceRoleClient();

    return await new CreatePayPalCheckoutUseCase(
      new SupabaseProductRepository(userClient),
      new SupabasePricingConfigRepository(userClient),
      new SupabaseAccessRepository(serviceClient),
      new SupabasePaymentRepository(serviceClient),
      createPayPalGateway(),
    ).execute({
      studentId: userId,
      productId: params.productId,
      country: await getVisitorCountry(),
      siteUrl,
    });
  } catch (error) {
    console.error("[startPayPalCheckoutAction]", error);
    return { outcome: "unexpected_error" };
  }
}
