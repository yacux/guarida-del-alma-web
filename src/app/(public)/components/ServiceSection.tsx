"use client";

import { useCallback, useState } from "react";
import type { ProductModalData } from "./ProductDetailsModal";

import ServiceCard from "./ServiceCard";
import ProductDetailsModal from "./ProductDetailsModal";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

// ============================================================
// TIPOS
// ============================================================

export interface Benefit {
  texto: string;
  resaltado?: string;
  extra?: string;
  isItalic?: boolean;
  onlyText?: boolean;
}

/**
 * Datos necesarios para mostrar una card de curso o taller.
 *
 * Hereda los datos del modal compartido y agrega el CTA
 * específico que mostrará cada ServiceCard.
 */
export interface ServiceData extends ProductModalData {
  cta: string;
}

interface ServiceSectionProps {
  title: string;
  strongTitle: string;
  benefits: Benefit[];
  services: ServiceData[];
  inverted?: boolean;
}

// ============================================================
// COMPONENTE
// ============================================================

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

  const closeModal = useCallback(() => {
    setSelectedService(null);
  }, []);

  return (
    <>
      <div className="container-guarida grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-20 items-center relative z-10">
        {/* Columna de contenido: título y beneficios */}
        <div
          className={`lg:col-span-2 relative z-10 content-center ${
            inverted ? "lg:order-last" : ""
          }`}
        >
          <h2 className="text-4xl md:text-5xl font-spiritual text-guarida-violet mb-8">
            {title}
            <span className="italic text-guarida-fuchsia">{strongTitle}</span>
          </h2>

          <ul className="space-y-4 text-center sm:text-start text-guarida-violet/94 text-lg leading-relaxed w-full">
            {benefits.map((item, index) => (
              <li key={`benefit-${index}`} className="flex w-full gap-3">
                {item.onlyText ? (
                  <span className="italic w-full">{item.texto}</span>
                ) : (
                  <span className="w-full">
                    {item.texto}

                    <strong
                      className={`text-guarida-fuchsia font-medium ${
                        item.isItalic ? "italic" : ""
                      }`}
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

        {/* Columna de cards: carrusel */}
        <div className="relative z-10 w-full min-w-0 lg:col-span-3">
          <Carousel
            opts={{
              align: "start",
              loop: false,
              slidesToScroll: 1,
            }}
            className="w-full relative"
          >
            {/* Gradientes en los extremos */}
            <div className="w-0 bg-linear-to-l from-transparent to-violet-50/50 z-30 absolute top-0 left-0 h-full sm:w-5 pointer-events-none" />

            <div className="w-0 bg-linear-to-r from-transparent to-violet-50/50 z-30 absolute top-0 right-0 h-full sm:w-5 pointer-events-none" />

            <CarouselContent className="-ml-4 relative py-4">
              {services.map((service, index) => (
                <CarouselItem
                  key={`${service.title}-${index}`}
                  className="basis-[65%] sm:basis-[53%] md:basis-[45%]"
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

      {/* Modal compartido para cursos, talleres y programas */}
      <ProductDetailsModal product={selectedService} onClose={closeModal} />
    </>
  );
}
