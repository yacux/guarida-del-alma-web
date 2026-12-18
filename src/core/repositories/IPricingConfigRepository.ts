// src/core/repositories/IPricingConfigRepository.ts

import type { PricingConfig } from "../entities/Pricing";

export interface IPricingConfigRepository {
  /**
   * Grupos de precio y el grupo de cada país (configuración pública: la lee
   * cualquier visitante, porque los precios se muestran en la landing).
   */
  getPricingConfig(): Promise<PricingConfig>;
}
