// app/src/app/(public)/components/ServiceCard.tsx

"use client";

import Image from "next/image";
import type { ProductType } from "@/core/entities/shared";
import type { Currency } from "@/core/entities/Pricing";
import { formatPrice } from "@/shared/pricing/formatPrice";

type ServiceCardProps = {
  title: string;
  description: string;
  cta: string;
  srcImg: string;
  productType?: ProductType;
  /** Precio ya resuelto según el país de quien visita. */
  price?: { amount: number; currency: Currency };
  accessDurationMonths?: number | null;
  onSelect?: () => void;
};

const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  course: "Curso",
  workshop: "Taller",
  program: "Programa",
};

export default function ServiceCard({
  title,
  cta,
  srcImg,
  productType,
  price,
  accessDurationMonths,
  onSelect,
}: ServiceCardProps) {
  const imageSource = srcImg || "/logoTerminado.png";
  const typeLabel = productType ? PRODUCT_TYPE_LABELS[productType] : null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.();
        }
      }}
      className="h-full relative z-10 w-full overflow-hidden sm:w-80% shadow-guarida-fuchsia/14 hover:shadow-guarida-fuchsia/23 shadow-lg rounded-xl border 
                  transition-all duration-500
                  hover:scale-[1.01] cursor-pointer border-guarida-fuchsia/20
                  bg-white/76 hover:bg-white text-left"
    >
      <div className="flex flex-col h-full gap-4">
        <Image
          alt={title}
          className="md:h-auto object-cover max-w-full w-full rounded-t-xl"
          src={imageSource}
          width={140}
          height={140}
        />

        {/* Tipo, precio, título y botón (la descripción completa va en el modal) */}
        <div className="grow flex flex-col gap-2 h-full text-guarida-violet p-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            {typeLabel && (
              <span className="uppercase tracking-wider text-guarida-fuchsia">
                {typeLabel}
              </span>
            )}
            {price && (
              <span className="text-guarida-violet/80">
                {formatPrice(price.amount, price.currency)}
              </span>
            )}
          </div>

          <h3
            className="text-base md:text-xl font-semibold font-spiritual uppercase mb-1 
                       leading-tight whitespace-pre-line"
          >
            {title}
          </h3>

          {/* El botón abre el modal con la descripción completa y el precio;
              desde ahí se compra. Así nadie llega a pagar sin ver qué compra. */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.();
            }}
            className="shrink-0 inline-block mr-auto mt-auto  
                     px-5 py-2 rounded-full bg-guarida-fuchsia text-white text-sm font-medium tracking-wide
                     hover:brightness-125 transition-all whitespace-pre-line text-center shadow-lg active:scale-95 cursor-pointer"
          >
            {cta}
          </button>
        </div>
      </div>
    </div>
  );
}
