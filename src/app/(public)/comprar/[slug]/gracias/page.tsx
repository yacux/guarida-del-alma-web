// ============================================================
// src/app/comprar/[slug]/gracias/page.tsx
//
// A donde PayPal devuelve a la compradora después de aprobar el pago
// (?token=<id de la orden de PayPal>). Acá se COBRA la orden en el servidor y
// se otorga el acceso. Es idempotente: recargar la página no cobra dos veces.
// Si la compradora no llega a esta página, el webhook de PayPal hace lo mismo.
// ============================================================
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { createSupabaseServiceRoleClient } from "@/infrastructure/config/supabaseServiceRoleClient";
import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { SupabasePaymentRepository } from "@/infrastructure/repositories/supabase-payment.repository";
import { createPayPalGateway } from "@/infrastructure/adapters/createPayPalGateway";
import { SyncPayPalPaymentUseCase } from "@/application/use-cases/sync-paypal-payment/SyncPayPalPaymentUseCase";
import { buildWhatsAppUrl } from "@/shared/whatsapp/buildWhatsAppUrl";
import { ResultView, type CheckoutResultKind } from "./ResultView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}

export default async function CheckoutResultPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const { token } = await searchParams;

  const { userId } = await auth();
  if (!userId) redirect("/login");
  if (!token) redirect(`/comprar/${slug}`);

  const client = await createSupabaseServerClient();
  const product = await new SupabaseProductRepository(client).findBySlug(slug);
  if (!product) notFound();

  let kind: CheckoutResultKind;
  try {
    const result = await new SyncPayPalPaymentUseCase(
      new SupabasePaymentRepository(createSupabaseServiceRoleClient()),
      createPayPalGateway(),
    ).execute({
      paypalOrderId: token,
      capture: true,
      expectedStudentId: userId,
    });

    switch (result.outcome) {
      case "completed":
        kind = result.reviewReason ? "completed_review" : "completed";
        break;
      case "pending":
        kind = "pending";
        break;
      case "failed":
        kind = "failed";
        break;
      case "review":
        kind = "review";
        break;
      default:
        kind = "not_found"; // not_found y forbidden: no se distingue a propósito
    }
  } catch (error) {
    console.error("[CheckoutResultPage]", error);
    kind = "error";
  }

  return (
    <ResultView
      kind={kind}
      productName={product.name}
      slug={product.slug}
      whatsappUrl={buildWhatsAppUrl(
        process.env.NEXT_PUBLIC_HEBE_WHATSAPP_NUMBER,
        `Hola Hebe! Tuve un inconveniente con el pago de "${product.name}".`,
      )}
    />
  );
}
