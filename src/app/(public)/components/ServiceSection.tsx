"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import ServiceCard from "./ServiceCard";
import type { ProductType } from "@/core/entities/shared";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export interface Benefit {
  texto: string;
  resaltado?: string;
  extra?: string;
  isItalic?: boolean;
  onlyText?: boolean;
}

export interface ServiceData {
  title: string;
  description: string;
  href: string;
  cta: string;
  srcImg: string;
  productType?: ProductType;
  priceArs?: number;
}

interface ServiceSectionProps {
  title: string;
  strongTitle: string;
  benefits: Benefit[];
  services: ServiceData[];
  inverted?: boolean;
}

const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  course: "Curso",
  workshop: "Taller",
  program: "Programa",
};

export default function ServiceSection({
  title,
  strongTitle,
  benefits,
  services,
  inverted = false,
}: ServiceSectionProps) {
  const [selectedService, setSelectedService] = useState<ServiceData | null>(
    null,
  );

  // Cierra el modal con Escape y bloquea el scroll de fondo mientras está abierto
  useEffect(() => {
    if (!selectedService) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedService(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedService]);

  return (
    <>
      <div className="container-guarida grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-20 items-center relative z-10">
        {/* Columna de Contenido (Título + Beneficios) */}
        <div
          className={`lg:col-span-2 relative z-10 content-center ${inverted ? "lg:order-last" : ""}`}
        >
          <h2 className="text-4xl md:text-5xl font-spiritual text-guarida-violet mb-8">
            {title}
            <span className="italic text-guarida-fuchsia">{strongTitle}</span>
          </h2>

          <ul className="space-y-4 text-guarida-violet/94 text-lg leading-relaxed max-w-md">
            {benefits.map((item, index) => (
              <li key={`benefit-${index}`} className="flex items-start gap-3">
                <span className="text-guarida-fuchsia mt-0.5 text-xl">✓</span>
                {item.onlyText ? (
                  <span className="italic">{item.texto}</span>
                ) : (
                  <span>
                    {item.texto}
                    <strong
                      className={`text-guarida-fuchsia font-medium ${item.isItalic ? "italic" : ""}`}
                    >
                      {item.resaltado}
                    </strong>
                    {item.extra}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Columna de Cards con Carrusel en eje X y adelanto visual */}
        <div className="relative z-10 w-full min-w-0 lg:col-span-3">
          <Carousel
            opts={{
              align: "start",
              loop: false,
              slidesToScroll: 1,
            }}
            className="w-full relative"
          >
            {/* Gradientes fijos en los extremos del carrusel */}
            <div className="w-0 bg-linear-to-l from-transparent to-violet-50/50 z-30 absolute top-0 left-0 h-full sm:w-5 pointer-events-none" />
            <div className="w-0 bg-linear-to-r from-transparent to-violet-50/50 z-30 absolute top-0 right-0 h-full sm:w-5 pointer-events-none" />

            <CarouselContent className="-ml-4 relative py-4">
              {services.map((service, index) => (
                <CarouselItem
                  key={`${service.title}-${index}`}
                  className="basis-[84%] sm:basis-[72%] md:basis-[45%]"
                >
                  <div className="h-full">
                    <ServiceCard
                      {...service}
                      onSelect={() => setSelectedService(service)}
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>

            {services.length > 1 && (
              <CarouselPrevious
                type="button"
                className="z-40 size-10 rounded-full border-guarida-fuchsia/50 text-guarida-violet hover:bg-guarida-fuchsia hover:text-white cursor-pointer"
              />
            )}
            {services.length > 1 && (
              <CarouselNext
                type="button"
                className="z-40 size-10 rounded-full border-guarida-fuchsia/50 text-guarida-violet hover:bg-guarida-fuchsia hover:text-white cursor-pointer"
              />
            )}
          </Carousel>
        </div>
      </div>
      {/* Modal con descripción completa y botón de compra */}
      {selectedService &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            onClick={() => setSelectedService(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-guarida-dark-violet/70 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl bg-white border border-guarida-fuchsia/20 shadow-2xl overflow-hidden text-guarida-violet"
            >
              {/* Botón cerrar */}
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Cerrar ventana"
                className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 text-guarida-violet hover:bg-guarida-fuchsia hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* Portada */}
              <div className="relative w-full aspect-video bg-violet-100">
                <Image
                  src={selectedService.srcImg || "/logo.jpg"}
                  alt={selectedService.title}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Contenido */}
              <div className="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-2">
                  {selectedService.productType && (
                    <span className="uppercase tracking-widest text-guarida-fuchsia">
                      {PRODUCT_TYPE_LABELS[selectedService.productType]}
                    </span>
                  )}
                  <span className="text-guarida-violet/80 text-sm font-bold">
                    ${(selectedService.priceArs ?? 0).toFixed(2)}
                  </span>
                </div>

                <h3
                  id="service-modal-title"
                  className="text-2xl sm:text-3xl font-spiritual uppercase text-guarida-violet mb-4 leading-tight"
                >
                  {selectedService.title}
                </h3>

                <p className="text-guarida-violet/85 text-sm sm:text-base leading-relaxed mb-7 max-h-48 overflow-y-auto pr-1">
                  {selectedService.description}
                </p>

                <div className="flex items-center gap-3">
                  <Link
                    href={selectedService.href}
                    onClick={() => setSelectedService(null)}
                    className="w-full text-center py-3.5 px-6 rounded-full bg-guarida-fuchsia text-white text-xs sm:text-sm font-semibold uppercase tracking-widest shadow-lg shadow-guarida-fuchsia/25 hover:brightness-110 transition-all active:scale-95"
                  >
                    Comprar{" "}
                    {selectedService.productType
                      ? PRODUCT_TYPE_LABELS[
                          selectedService.productType
                        ].toLowerCase()
                      : "formación"}
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
