// ============================================================
// src/app/comprar/[slug]/_components/PaymentOptions.tsx
// ============================================================
"use client";

import { useState, useTransition } from "react";
import { Loader2, MessageCircle } from "lucide-react";
import { startPayPalCheckoutAction } from "../_actions/start-paypal-checkout.action";
import type { PaymentMethodsAvailability } from "@/shared/checkout/availablePaymentMethods";
import type { UUID } from "@/core/entities/shared";

interface PaymentOptionsProps {
  productId: UUID;
  methods: PaymentMethodsAvailability;
  whatsappUrl: string | null;
}

const ERROR_MESSAGE: Record<string, string> = {
  already_active: "Ya tenés acceso a este producto. Entrá a tu aula virtual.",
  product_unavailable: "Este producto no está disponible para la compra.",
  not_available_in_country: "PayPal no está disponible para tu país. Podés pagar por WhatsApp.",
  gateway_error: "PayPal no respondió. Probá de nuevo en unos minutos o pagá por WhatsApp.",
  unauthenticated: "Tu sesión venció. Volvé a iniciar sesión.",
  unexpected_error: "No pudimos iniciar el pago. Probá de nuevo o pagá por WhatsApp.",
};

export function PaymentOptions({ productId, methods, whatsappUrl }: PaymentOptionsProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handlePayPal() {
    setError(null);
    startTransition(async () => {
      const result = await startPayPalCheckoutAction({ productId });
      if (result.outcome === "created") {
        // Se manda a la compradora a PayPal para que apruebe el pago.
        window.location.href = result.approvalUrl;
        return;
      }
      setError(ERROR_MESSAGE[result.outcome] ?? ERROR_MESSAGE.unexpected_error);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {methods.paypal && (
        <button
          type="button"
          onClick={handlePayPal}
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0070ba] px-5 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Pagar con PayPal
        </button>
      )}

      {methods.mercadopago === "enabled" && (
        <button
          type="button"
          className="w-full rounded-xl bg-[#009ee3] px-5 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Pagar con Mercado Pago
        </button>
      )}

      {methods.mercadopago === "soon" && (
        <div className="w-full rounded-xl border border-white/10 bg-white/5 px-5 py-3.5 text-center text-sm text-white/50">
          Mercado Pago — muy pronto. Mientras tanto, podés coordinar el pago por WhatsApp.
        </div>
      )}

      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-guarida-sky/30 px-5 py-3.5 text-sm font-medium text-guarida-sky transition-colors hover:bg-guarida-sky/10"
        >
          <MessageCircle className="h-4 w-4" />
          Pagar por transferencia (coordinar por WhatsApp)
        </a>
      ) : (
        <p className="text-center text-xs text-white/40">
          Escribile a Hebe por WhatsApp para coordinar el pago por transferencia.
        </p>
      )}

      <p className="text-center text-xs text-white/40">
        Con la transferencia, Hebe te asigna el producto manualmente en cuanto
        confirma tu comprobante.
      </p>

      {error && <p className="text-center text-xs text-red-400">{error}</p>}
    </div>
  );
}
