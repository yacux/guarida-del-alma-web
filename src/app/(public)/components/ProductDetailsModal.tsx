// src/app/(public)/components/ProductDetailsModal.tsx

"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { X, Clock3 } from "lucide-react";
import type { ProductType } from "@/core/entities/shared";
import type { Currency } from "@/core/entities/Pricing";
import { formatPrice } from "@/shared/pricing/formatPrice";
import { formatAccessDuration } from "@/shared/products/formatAccessDuration";

export interface ProductModalData {
  title: string;
  description: string;
  href: string;
  srcImg: string;
  productType?: ProductType;
  price?: {
    amount: number;
    currency: Currency;
  };
  accessDurationMonths?: number | null;
}

const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  course: "Curso",
  workshop: "Taller",
  program: "Programa",
};

interface ProductDetailsModalProps {
  product: ProductModalData | null;
  onClose: () => void;
}

export default function ProductDetailsModal({
  product,
  onClose,
}: ProductDetailsModalProps) {
  // Escape para cerrar y bloqueo del scroll de fondo.
  useEffect(() => {
    if (!product) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  if (!product || typeof document === "undefined") {
    return null;
  }

  const durationLabel = formatAccessDuration(product.accessDurationMonths);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
      className="
        fixed inset-0 z-50 flex items-center justify-center
        bg-guarida-dark-violet/70 backdrop-blur-sm
        p-4 animate-in fade-in duration-200
      "
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="
          relative w-full max-w-lg max-h-[90vh]
          rounded-3xl bg-white
          border border-guarida-fuchsia/20
          shadow-2xl overflow-y-auto
          text-guarida-violet
        "
      >
        {/* Botón cerrar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="
            absolute top-3.5 right-3.5 z-10
            w-9 h-9 rounded-full
            bg-white/90 text-guarida-violet
            hover:bg-guarida-fuchsia hover:text-white
            flex items-center justify-center
            shadow-md transition-colors cursor-pointer
          "
        >
          <X size={18} />
        </button>

        {/* Portada */}
        <div className="relative w-full aspect-video bg-violet-100">
          <Image
            src={product.srcImg || "/logoTerminado.png"}
            alt={product.title}
            fill
            sizes="(max-width: 512px) 100vw, 512px"
            className="object-cover"
          />
        </div>

        {/* Contenido */}
        <div className="p-6 sm:p-7">
          {/* Tipo y precio */}
          <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-3">
            {product.productType && (
              <span className="uppercase tracking-widest text-guarida-fuchsia">
                {PRODUCT_TYPE_LABELS[product.productType]}
              </span>
            )}

            {product.price && (
              <span className="text-guarida-violet/80 text-sm font-bold">
                {formatPrice(product.price.amount, product.price.currency)}
              </span>
            )}
          </div>

          {/* Nombre */}
          <h3
            id="product-modal-title"
            className="
              text-2xl sm:text-3xl font-spiritual
              uppercase text-guarida-violet
              mb-4 leading-tight
            "
          >
            {product.title}
          </h3>

          {/* Duración */}
          {durationLabel && (
            <div
              className="
              inline-flex items-center gap-2
              rounded-full bg-violet-50
              border border-guarida-violet/10
              px-3 py-2 mb-5
              text-xs font-medium text-guarida-violet/80
            "
            >
              <Clock3 size={15} className="text-guarida-fuchsia" />
              {durationLabel}
            </div>
          )}

          {/* Descripción completa */}
          {product.description && (
            <p
              className="
              text-guarida-violet/85
              text-sm sm:text-base leading-relaxed
              mb-7 max-h-48 overflow-y-auto pr-1
            "
            >
              {product.description}
            </p>
          )}

          {/* Comprar */}
          <Link
            href={product.href}
            onClick={onClose}
            className="
              block w-full text-center
              py-3.5 px-6 rounded-full
              bg-guarida-fuchsia text-white
              text-xs sm:text-sm font-semibold
              uppercase tracking-widest
              shadow-lg shadow-guarida-fuchsia/25
              hover:brightness-110
              transition-all active:scale-95
            "
          >
            Comprar{" "}
            {product.productType
              ? PRODUCT_TYPE_LABELS[product.productType].toLowerCase()
              : "formación"}
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
