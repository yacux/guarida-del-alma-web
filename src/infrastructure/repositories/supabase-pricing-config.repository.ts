// src/infrastructure/repositories/supabase-pricing-config.repository.ts

import type { SupabaseClient } from "@supabase/supabase-js";
import type { IPricingConfigRepository } from "@/core/repositories/IPricingConfigRepository";
import type { PricingConfig } from "@/core/entities/Pricing";

interface TierRow {
  code: string;
  multiplier: number | string;
  is_default: boolean;
}
interface CountryRow {
  country_code: string;
  tier_code: string;
}

export class SupabasePricingConfigRepository implements IPricingConfigRepository {
  constructor(private readonly client: SupabaseClient) {}

  async getPricingConfig(): Promise<PricingConfig> {
    const [tiersResult, countriesResult] = await Promise.all([
      this.client.from("pricing_tiers").select("code, multiplier, is_default"),
      this.client.from("pricing_tier_countries").select("country_code, tier_code"),
    ]);

    if (tiersResult.error) {
      throw new Error(`[PricingConfigRepository] grupos: ${tiersResult.error.message}`);
    }
    if (countriesResult.error) {
      throw new Error(`[PricingConfigRepository] países: ${countriesResult.error.message}`);
    }

    return {
      tiers: (tiersResult.data ?? []).map((t: TierRow) => ({
        code: t.code,
        // numeric puede llegar como texto según el cliente: se normaliza.
        multiplier: Number(t.multiplier),
        isDefault: t.is_default,
      })),
      countryTiers: Object.fromEntries(
        (countriesResult.data ?? []).map((c: CountryRow) => [c.country_code, c.tier_code]),
      ),
    };
  }
}
