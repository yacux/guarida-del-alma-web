// src/app/(public)/components/TransformationPrograms.tsx

import type { Program } from "@/core/entities/Product";

import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { SupabasePricingConfigRepository } from "@/infrastructure/repositories/supabase-pricing-config.repository";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";

import { GetProductPricesUseCase } from "@/application/use-cases/get-product-prices/GetProductPricesUseCase";
import { getVisitorCountry } from "@/shared/geo/getVisitorCountry";

import { mapProductToService } from "./mapProductToService";
import TransformationProgramsView from "./TransformationProgramsView";

export default async function TransformationPrograms() {
  const supabase = await createSupabaseServerClient();

  const productRepository = new SupabaseProductRepository(supabase);
  const allProducts = await productRepository.findAllActiveWithDetails();

  // Filtramos programas conservando su tipo específico.
  const programs = allProducts.filter(
    (product): product is Program => product.productType === "program",
  );

  if (programs.length === 0) {
    return null;
  }

  // Precio según el país del visitante.
  const country = await getVisitorCountry();

  const prices = await new GetProductPricesUseCase(
    new SupabasePricingConfigRepository(supabase),
  ).execute({
    products: programs,
    country,
  });

  // Adaptamos los programas al formato común de cards y modal.
  const programServices = programs.map((product) =>
    mapProductToService(product, prices[product.id]),
  );

  return <TransformationProgramsView programs={programServices} />;
}
