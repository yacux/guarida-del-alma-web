// src/application/use-cases/create-paypal-checkout/CreatePayPalCheckoutUseCase.input.dto.ts

import type { ClerkUserId, UUID } from "@/core/entities/shared";
import type { CountryCode } from "@/core/entities/Pricing";

export interface CreatePayPalCheckoutInput {
  studentId: ClerkUserId;
  productId: UUID;
  /** País detectado EN EL SERVIDOR (nunca enviado por el navegador). */
  country: CountryCode | null;
  /** Dirección pública del sitio, sin barra final (para las URLs de retorno). */
  siteUrl: string;
}
