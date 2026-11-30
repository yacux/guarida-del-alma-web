"use client";

import Link from "next/link";
import Image from "next/image";
import type { ProductType } from "@/core/entities/shared";

type ServiceCardProps = {
  title: string;
  description: string;
  href: string;
  cta: string;
  srcImg: string;
  productType?: ProductType;
  priceArs?: number;
  onSelect?: () => void;
};

const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  course: "Curso",
  workshop: "Taller",
  program: "Programa",
};

export default function ServiceCard({
  title,
  href,
  cta,
  srcImg,
  productType,
  priceArs = 0,
  onSelect,
}: ServiceCardProps) {
  const imageSource = srcImg || "/logo.jpg";
  const typeLabel = productType ? PRODUCT_TYPE_LABELS[productType] : null;
  const formattedPrice = `$${priceArs.toFixed(2)}`;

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
                  hover:scale-[1.01] cursor-pointer border-guarida-fuchsia/20 hover:border-guarida-fuchsia/30
                  bg-white/76 hover:bg-white text-left"
    >
      <div className="flex flex-col h-full gap-4 p-2">
        <Image
          alt={title}
          className="md:h-auto object-cover max-w-full w-full rounded-xl"
          src={imageSource}
          width={140}
          height={140}
        />

        {/* Tipo, precio, título y CTA (sin descripción) */}
        <div className="grow flex flex-col gap-2 h-full text-guarida-violet p-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            {typeLabel && (
              <span className="uppercase tracking-wider text-guarida-fuchsia">
                {typeLabel}
              </span>
            )}
            <span className="text-guarida-violet/80">{formattedPrice}</span>
          </div>

          <h3
            className="text-base md:text-xl font-semibold font-spiritual uppercase mb-1 
                       leading-tight whitespace-pre-line"
          >
            {title}
          </h3>

          <Link
            href={href}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 inline-block mr-auto mt-auto  
                     px-5 py-2 rounded-full bg-guarida-fuchsia text-white text-sm font-medium tracking-wide
                     hover:brightness-125 transition-all whitespace-pre-line text-center shadow-lg active:scale-95"
          >
            {cta}
          </Link>
        </div>
      </div>
    </div>
  );
}
