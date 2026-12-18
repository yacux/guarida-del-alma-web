// ============================================================
// src/application/use-cases/get-product-prices/GetProductPricesUseCase.ts
//
// Resuelve el precio de varios productos para un país:
//   Argentina → pesos | resto → dólares (Precio Global × porcentaje del grupo).
//
// La configuración de grupos se lee una sola vez (y no se lee para Argentina).
// El mismo cálculo debe usarse en el checkout, en el servidor.
// ============================================================

import type { IPricingConfigRepository } from "@/core/repositories/IPricingConfigRepository";
import type { Product } from "@/core/entities/Product";
import type { UUID } from "@/core/entities/shared";
import {
  ARGENTINA,
  normalizeCountryCode,
  resolveProductPrice,
  type CountryCode,
  type PricingConfig,
  type ProductPrice,
} from "@/core/entities/Pricing";

export interface GetProductPricesInput {
  products: Pick<Product, "id" | "priceArs" | "priceUsd">[];
  country: CountryCode | null | undefined;
}

/** Precio resuelto por id de producto. */
export type GetProductPricesOutput = Record<UUID, ProductPrice>;

const EMPTY_CONFIG: PricingConfig = { tiers: [], countryTiers: {} };

export class GetProductPricesUseCase {
  constructor(
    private readonly pricingConfigRepository: IPricingConfigRepository,
  ) {}

  async execute(input: GetProductPricesInput): Promise<GetProductPricesOutput> {
    const country = normalizeCountryCode(input.country);

    const needsConfig = country !== ARGENTINA && input.products.length > 0;
    const config = needsConfig
      ? await this.pricingConfigRepository.getPricingConfig()
      : EMPTY_CONFIG;

    const result: GetProductPricesOutput = {};
    for (const product of input.products) {
      result[product.id] = resolveProductPrice({
        priceArs: product.priceArs,
        priceUsd: product.priceUsd,
        country,
        config,
      });
    }
    return result;
  }
}
