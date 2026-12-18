// ============================================================
// src/app/comprar/[slug]/page.tsx
//
// Checkout de cualquier producto (curso, taller o programa).
// La ruta está protegida por el proxy: sin sesión se pide iniciar sesión y se
// vuelve acá (hace falta una cuenta para poder asignar el producto).
// El precio se calcula en el servidor con el país detectado: no hay forma de
// elegirlo desde el navegador.
// ============================================================
import { notFound, redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { SupabasePricingConfigRepository } from "@/infrastructure/repositories/supabase-pricing-config.repository";
import { SupabaseAccessRepository } from "@/infrastructure/repositories/supabase-access.repository";
import { isPayPalConfigured } from "@/infrastructure/adapters/createPayPalGateway";
import { GetProductPricesUseCase } from "@/application/use-cases/get-product-prices/GetProductPricesUseCase";
import { getVisitorCountry } from "@/shared/geo/getVisitorCountry";
import { countryName } from "@/shared/geo/countryName";
import { formatPrice } from "@/shared/pricing/formatPrice";
import { availablePaymentMethods } from "@/shared/checkout/availablePaymentMethods";
import { buildManualPaymentMessage } from "@/shared/checkout/buildManualPaymentMessage";
import { buildWhatsAppUrl } from "@/shared/whatsapp/buildWhatsAppUrl";
import { CheckoutView } from "./_components/CheckoutView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cancelado?: string }>;
}

export default async function CheckoutPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { cancelado } = await searchParams;

  const { userId } = await auth();
  if (!userId) redirect("/login");

  const client = await createSupabaseServerClient();

  const product = await new SupabaseProductRepository(client).findBySlug(slug);
  if (!product || !product.isActive) notFound();

  const country = await getVisitorCountry();
  const prices = await new GetProductPricesUseCase(
    new SupabasePricingConfigRepository(client),
  ).execute({ products: [product], country });
  const price = prices[product.id];

  const activeUntil = await new SupabaseAccessRepository(
    client,
  ).findActiveAccessExpiry(userId, product.id);

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? null;

  const whatsappUrl = buildWhatsAppUrl(
    process.env.NEXT_PUBLIC_HEBE_WHATSAPP_NUMBER,
    buildManualPaymentMessage({
      productName: product.name,
      priceLabel: formatPrice(price.amount, price.currency),
      email,
    }),
  );

  return (
    <CheckoutView
      product={{
        id: product.id,
        name: product.name,
        slug: product.slug,
        productType: product.productType,
        shortDescription: product.shortDescription,
      }}
      price={price}
      countryName={countryName(price.countryCode)}
      activeUntil={activeUntil}
      cancelled={cancelado === "1"}
      methods={availablePaymentMethods({
        country,
        paypalConfigured: isPayPalConfigured(),
        mercadopagoConfigured: false,
      })}
      whatsappUrl={whatsappUrl}
    />
  );
}
