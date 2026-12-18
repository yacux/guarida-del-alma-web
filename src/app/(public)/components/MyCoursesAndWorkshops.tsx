// app/src/app/(public)/components/MyCoursesAndWorkshops.tsx
import MyCoursesAndWorkshopsClient from "./MyCoursesAndWorkshopsClient";
import { mapProductToService } from "./mapProductToService";
import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { SupabasePricingConfigRepository } from "@/infrastructure/repositories/supabase-pricing-config.repository";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { GetProductPricesUseCase } from "@/application/use-cases/get-product-prices/GetProductPricesUseCase";
import { getVisitorCountry } from "@/shared/geo/getVisitorCountry";

const COURSE_BENEFITS = [
  {
    texto: "Certificación y acompañamiento ",
    resaltado: "personalizado",
    extra: ".",
    isItalic: true,
  },
  {
    texto: "6 meses o 1 año de ",
    resaltado: "duración",
    extra: ".",
    isItalic: false,
  },
  {
    texto: "Despertá tu potencial ",
    resaltado: "interno",
    extra: ".",
    isItalic: true,
    onlyText: true,
  },
];

const WORKSHOP_BENEFITS = [
  {
    texto: "Disponibilidad: 6 meses de acceso al ",
    resaltado: "contenido grabado",
    extra: ".",
    isItalic: false,
  },
  {
    texto: "Incluye un encuentro de integración ",
    resaltado: "en vivo",
    extra: ".",
    isItalic: true,
  },
  {
    texto: "Aprendé a tu propio ritmo.",
    resaltado: "",
    extra: "",
    isItalic: true,
    onlyText: true,
  },
];

export default async function MyCoursesAndWorkshops() {
  const supabase = await createSupabaseServerClient();
  const productRepository = new SupabaseProductRepository(supabase);
  const products = await productRepository.findAllActiveWithDetails();

  const workshopProducts = products.filter((p) => p.productType === "workshop");
  const courseProducts = products.filter((p) => p.productType === "course");

  // Precio según el país de quien visita: Argentina en pesos, el resto en
  // dólares (precio propio del país o el precio por defecto).
  const country = await getVisitorCountry();
  const prices = await new GetProductPricesUseCase(
    new SupabasePricingConfigRepository(supabase),
  ).execute({ products: [...courseProducts, ...workshopProducts], country });

  return (
    <MyCoursesAndWorkshopsClient
      workshops={workshopProducts.map((p) =>
        mapProductToService(p, prices[p.id]),
      )}
      courses={courseProducts.map((p) => mapProductToService(p, prices[p.id]))}
      workshopBenefits={WORKSHOP_BENEFITS}
      courseBenefits={COURSE_BENEFITS}
    />
  );
}
