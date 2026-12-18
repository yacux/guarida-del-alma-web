// ============================================================
// src/app/api/webhooks/paypal/route.ts
//
// Endpoint de los webhooks de PayPal. Es público (el proxy deja pasar
// /api/webhooks/*): la seguridad es la verificación de la firma con PayPal.
//   Firma inválida → 401   Cuerpo inválido → 400
//   Falla nuestra o de PayPal → 500 (PayPal reintenta)   Resto → 200
// ============================================================
import { createSupabaseServiceRoleClient } from "@/infrastructure/config/supabaseServiceRoleClient";
import { SupabasePaymentRepository } from "@/infrastructure/repositories/supabase-payment.repository";
import { createPayPalGateway } from "@/infrastructure/adapters/createPayPalGateway";
import { SyncPayPalPaymentUseCase } from "@/application/use-cases/sync-paypal-payment/SyncPayPalPaymentUseCase";
import { HandlePayPalWebhookUseCase } from "@/application/use-cases/handle-paypal-webhook/HandlePayPalWebhookUseCase";

const SIGNATURE_HEADERS = [
  "paypal-auth-algo",
  "paypal-cert-url",
  "paypal-transmission-id",
  "paypal-transmission-sig",
  "paypal-transmission-time",
] as const;

export async function POST(request: Request) {
  // El cuerpo CRUDO: la firma se verifica sobre el evento tal cual llegó.
  const rawBody = await request.text();

  const headers: Record<string, string | null> = {};
  for (const name of SIGNATURE_HEADERS) {
    headers[name] = request.headers.get(name);
  }

  try {
    const gateway = createPayPalGateway();
    const payments = new SupabasePaymentRepository(
      createSupabaseServiceRoleClient(),
    );
    const sync = new SyncPayPalPaymentUseCase(payments, gateway);

    const result = await new HandlePayPalWebhookUseCase(
      gateway,
      sync,
      payments,
    ).execute({
      headers,
      rawBody,
    });

    if (result.status === "invalid_signature") {
      return new Response("Firma inválida", { status: 401 });
    }
    if (result.status === "bad_payload") {
      return new Response("Evento inválido", { status: 400 });
    }
    return new Response("OK", { status: 200 });
  } catch (error) {
    console.error("[PayPal webhook]", error);
    return new Response("Error interno", { status: 500 });
  }
}
