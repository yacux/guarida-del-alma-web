// ============================================================
// src/app/(public)/components/mapProductToService.ts
//
// Traduce cualquier producto (curso, taller o programa)
// a los datos necesarios para mostrar su card y modal.
//
// El precio llega YA resuelto según el país de quien visita.
// ============================================================

import type { ProductVariant } from "@/core/entities/Product";
import type { ProductPrice } from "@/core/entities/Pricing";
import type { ServiceData } from "./ServiceSection";

export function mapProductToService(
  product: ProductVariant,
  price: ProductPrice | undefined,
): ServiceData {
  let accessDurationMonths: number;
  let cta: string;

  switch (product.productType) {
    case "course":
      accessDurationMonths = product.courseDetails.accessDurationMonths;
      cta = "Ver curso";
      break;

    case "workshop":
      accessDurationMonths = product.workshopDetails.accessDurationMonths;
      cta = "Ver taller";
      break;

    case "program":
      accessDurationMonths = product.programDetails.accessDurationMonths;
      cta = "Ver programa";
      break;
  }

  return {
    title: product.name,
    description: product.description ?? product.shortDescription ?? "",
    href: `/comprar/${product.slug}`,
    cta,
    srcImg: product.coverImageUrl ?? "/logoTerminado.png",
    productType: product.productType,
    accessDurationMonths,
    price: price
      ? {
          amount: price.amount,
          currency: price.currency,
        }
      : undefined,
  };
}
