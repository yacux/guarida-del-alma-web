// ============================================================
// src/infrastructure/adapters/PayPalAdapter.ts
//
// Implementa IPayPalGateway contra la API REST de PayPal (Orders v2).
//   Crear:    POST /v2/checkout/orders            (intent CAPTURE)
//   Consultar: GET /v2/checkout/orders/{id}
//   Cobrar:   POST /v2/checkout/orders/{id}/capture
//   Webhooks: POST /v1/notifications/verify-webhook-signature
// Autenticación: OAuth2 client credentials, con el token guardado hasta que vence.
// ============================================================

import type {
  IPayPalGateway,
  PayPalCreatedOrder,
  PayPalOrderState,
} from "@/core/services/IPayPalGateway";

export interface PayPalAdapterConfig {
  clientId: string;
  clientSecret: string;
  webhookId: string;
  /** https://api-m.sandbox.paypal.com (pruebas) o https://api-m.paypal.com (real) */
  baseUrl: string;
  /** Solo para pruebas. */
  fetchImpl?: typeof fetch;
}

interface PayPalCapture {
  id: string;
  status: string;
  amount: { currency_code: string; value: string };
}

interface PayPalOrderResponse {
  id: string;
  status: string;
  purchase_units?: Array<{
    reference_id?: string;
    custom_id?: string;
    payments?: { captures?: PayPalCapture[] };
  }>;
  payer?: { address?: { country_code?: string } };
  links?: Array<{ rel: string; href: string }>;
}

interface PayPalResponse<T> {
  ok: boolean;
  status: number;
  data: T;
}

export class PayPalAdapter implements IPayPalGateway {
  private token: { value: string; expiresAt: number } | null = null;
  private readonly fetchImpl: typeof fetch;

  constructor(private readonly config: PayPalAdapterConfig) {
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  // ── IPayPalGateway ─────────────────────────────────────────

  async createOrder(input: {
    referenceId: string;
    amount: number;
    currency: "USD";
    description: string;
    returnUrl: string;
    cancelUrl: string;
    idempotencyKey: string;
  }): Promise<PayPalCreatedOrder> {
    const response = await this.request<PayPalOrderResponse>(
      "POST",
      "/v2/checkout/orders",
      {
        headers: { "PayPal-Request-Id": input.idempotencyKey },
        body: {
          intent: "CAPTURE",
          purchase_units: [
            {
              reference_id: input.referenceId,
              custom_id: input.referenceId,
              description: input.description.slice(0, 127),
              amount: {
                currency_code: input.currency,
                value: input.amount.toFixed(2),
              },
            },
          ],
          payment_source: {
            paypal: {
              experience_context: {
                return_url: input.returnUrl,
                cancel_url: input.cancelUrl,
                user_action: "PAY_NOW",
                shipping_preference: "NO_SHIPPING",
                payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
              },
            },
          },
        },
      },
    );

    if (!response.ok) {
      throw new Error(
        `[PayPalAdapter.createOrder] ${response.status}: ${JSON.stringify(response.data)}`,
      );
    }

    const approval =
      response.data.links?.find((l) => l.rel === "payer-action") ??
      response.data.links?.find((l) => l.rel === "approve");

    if (!response.data.id || !approval) {
      throw new Error(
        "[PayPalAdapter.createOrder] PayPal no devolvió el id de la orden o el enlace de aprobación.",
      );
    }

    return { orderId: response.data.id, approvalUrl: approval.href };
  }

  async getOrder(orderId: string): Promise<PayPalOrderState> {
    const response = await this.request<PayPalOrderResponse>(
      "GET",
      `/v2/checkout/orders/${encodeURIComponent(orderId)}`,
    );
    if (!response.ok) {
      throw new Error(
        `[PayPalAdapter.getOrder] ${response.status}: ${JSON.stringify(response.data)}`,
      );
    }
    return this.toState(response.data);
  }

  async captureOrder(orderId: string): Promise<PayPalOrderState> {
    const response = await this.request<PayPalOrderResponse & { details?: Array<{ issue?: string }> }>(
      "POST",
      `/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
      { headers: { "PayPal-Request-Id": `capture-${orderId}` }, body: {} },
    );

    if (response.ok) return this.toState(response.data);

    // Casos esperados (no son errores): ya cobrada, o la compradora todavía no
    // aprobó. En ambos se devuelve el estado real de la orden.
    const issue = response.data?.details?.[0]?.issue;
    if (
      response.status === 422 &&
      (issue === "ORDER_ALREADY_CAPTURED" || issue === "ORDER_NOT_APPROVED")
    ) {
      return this.getOrder(orderId);
    }

    throw new Error(
      `[PayPalAdapter.captureOrder] ${response.status}: ${JSON.stringify(response.data)}`,
    );
  }

  async verifyWebhook(input: {
    headers: Record<string, string | null>;
    rawBody: string;
  }): Promise<boolean> {
    const h = input.headers;
    const authAlgo = h["paypal-auth-algo"];
    const certUrl = h["paypal-cert-url"];
    const transmissionId = h["paypal-transmission-id"];
    const transmissionSig = h["paypal-transmission-sig"];
    const transmissionTime = h["paypal-transmission-time"];

    if (!authAlgo || !certUrl || !transmissionId || !transmissionSig || !transmissionTime) {
      return false;
    }

    let event: unknown;
    try {
      event = JSON.parse(input.rawBody);
    } catch {
      return false;
    }

    const response = await this.request<{ verification_status?: string }>(
      "POST",
      "/v1/notifications/verify-webhook-signature",
      {
        body: {
          auth_algo: authAlgo,
          cert_url: certUrl,
          transmission_id: transmissionId,
          transmission_sig: transmissionSig,
          transmission_time: transmissionTime,
          webhook_id: this.config.webhookId,
          webhook_event: event,
        },
      },
    );

    // Un fallo de PayPal al verificar es transitorio: se lanza para que el
    // webhook responda 500 y PayPal lo reintente.
    if (!response.ok) {
      throw new Error(
        `[PayPalAdapter.verifyWebhook] ${response.status}: ${JSON.stringify(response.data)}`,
      );
    }

    return response.data.verification_status === "SUCCESS";
  }

  // ── Internos ───────────────────────────────────────────────

  private toState(data: PayPalOrderResponse): PayPalOrderState {
    const unit = data.purchase_units?.[0];
    const capture = unit?.payments?.captures?.[0] ?? null;

    return {
      orderId: data.id,
      status: data.status,
      referenceId: unit?.custom_id ?? unit?.reference_id ?? null,
      capture: capture
        ? {
            id: capture.id,
            status: capture.status,
            amount: Number(capture.amount.value),
            currency: capture.amount.currency_code,
          }
        : null,
      payerCountry: data.payer?.address?.country_code ?? null,
    };
  }

  private async getAccessToken(): Promise<string> {
    if (this.token && Date.now() < this.token.expiresAt - 60_000) {
      return this.token.value;
    }

    const basic = Buffer.from(
      `${this.config.clientId}:${this.config.clientSecret}`,
    ).toString("base64");

    const response = await this.fetchImpl(`${this.config.baseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    const data = (await response.json()) as {
      access_token?: string;
      expires_in?: number;
    };

    if (!response.ok || !data.access_token) {
      throw new Error(`[PayPalAdapter] No se pudo obtener el token (${response.status}).`);
    }

    this.token = {
      value: data.access_token,
      expiresAt: Date.now() + (data.expires_in ?? 300) * 1000,
    };
    return this.token.value;
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    options: { body?: unknown; headers?: Record<string, string> } = {},
  ): Promise<PayPalResponse<T>> {
    const token = await this.getAccessToken();

    const response = await this.fetchImpl(`${this.config.baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

    const text = await response.text();
    let data: unknown = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }

    return { ok: response.ok, status: response.status, data: data as T };
  }
}
