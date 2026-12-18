// ============================================================
// src/app/comprar/[slug]/_components/CheckoutView.tsx
//
// Resumen de compra. Presentacional: recibe todo ya resuelto por la página.
// ============================================================
import Link from "next/link";
import type { PriceSource, Currency } from "@/core/entities/Pricing";
import type { ProductType, UUID } from "@/core/entities/shared";
import type { PaymentMethodsAvailability } from "@/shared/checkout/availablePaymentMethods";
import { formatPrice } from "@/shared/pricing/formatPrice";
import { PaymentOptions } from "./PaymentOptions";

const TYPE_LABEL: Record<ProductType, string> = {
  course: "Curso",
  workshop: "Taller",
  program: "Programa",
};

interface CheckoutViewProps {
  product: {
    id: UUID;
    name: string;
    slug: string;
    productType: ProductType;
    shortDescription: string | null;
  };
  price: { amount: number; currency: Currency; source: PriceSource };
  countryName: string | null;
  /** Vencimiento del acceso vigente, si ya lo tiene. */
  activeUntil: string | null;
  cancelled: boolean;
  methods: PaymentMethodsAvailability;
  whatsappUrl: string | null;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });

export function CheckoutView({
  product,
  price,
  countryName,
  activeUntil,
  cancelled,
  methods,
  whatsappUrl,
}: CheckoutViewProps) {
  return (
    <main className="mx-auto max-w-lg space-y-6 px-4 py-10 text-white">
      <div>
        <p className="text-xs uppercase tracking-widest text-guarida-sky">
          {TYPE_LABEL[product.productType]}
        </p>
        <h1 className="mt-1 text-2xl font-semibold">{product.name}</h1>
        {product.shortDescription && (
          <p className="mt-2 text-sm text-white/60">{product.shortDescription}</p>
        )}
      </div>

      {cancelled && !activeUntil && (
        <p className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-200">
          Cancelaste el pago en PayPal. No se te cobró nada. Podés intentarlo de nuevo.
        </p>
      )}

      {activeUntil ? (
        <div className="space-y-3 rounded-xl border border-guarida-sky/20 bg-guarida-sky/5 p-5">
          <p className="text-sm">
            Ya tenés acceso a este producto hasta el{" "}
            <strong>{formatDate(activeUntil)}</strong>.
          </p>
          <Link
            href={`/aula-virtual/${product.slug}`}
            className="inline-block rounded-lg bg-guarida-violet px-4 py-2 text-sm font-medium"
          >
            Ir a mi aula virtual
          </Link>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-white/10 bg-guarida-dark-violet p-5">
            <p className="text-sm text-white/50">Total a pagar</p>
            <p className="mt-1 text-3xl font-bold">
              {formatPrice(price.amount, price.currency)}
            </p>
            <p className="mt-2 text-xs text-white/40">
              {price.currency === "ARS"
                ? "Precio en pesos argentinos."
                : countryName
                  ? `Precio en dólares para compradores desde ${countryName}.`
                  : "Precio en dólares."}
            </p>
          </div>

          <PaymentOptions
            productId={product.id}
            methods={methods}
            whatsappUrl={whatsappUrl}
          />
        </>
      )}
    </main>
  );
}
