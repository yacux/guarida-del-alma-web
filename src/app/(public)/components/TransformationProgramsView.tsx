"use client";

import { useState } from "react";
import Image from "next/image";
import { Clock3 } from "lucide-react";
import type { ServiceData } from "./ServiceSection";
import ProductDetailsModal from "./ProductDetailsModal";

import { formatPrice } from "@/shared/pricing/formatPrice";
import { formatAccessDuration } from "@/shared/products/formatAccessDuration";

const PROGRAM_BADGES: Record<string, string> = {
  "programa-ave-fenix": "Más completo",
};

const DEFAULT_PROGRAM_IMAGES: Record<string, string> = {
  "programa-flor-de-loto": "/servicios/flor-de-loto.png",
  "programa-ave-fenix": "/servicios/ave-fenix.png",
};

function getProgramSlug(program: ServiceData): string {
  return program.href.split("/").pop() ?? "";
}

function getProgramImage(program: ServiceData): string {
  const slug = getProgramSlug(program);

  // Si el mapper encontró una imagen específica, la utilizamos.
  if (program.srcImg && program.srcImg !== "/logoTerminado.png") {
    return program.srcImg;
  }

  // De lo contrario, buscamos una imagen predeterminada.
  return DEFAULT_PROGRAM_IMAGES[slug] ?? program.srcImg;
}

export default function TransformationProgramsView({
  programs,
}: {
  programs: ServiceData[];
}) {
  const [selectedProgram, setSelectedProgram] = useState<ServiceData | null>(
    null,
  );

  if (programs.length === 0) {
    return null;
  }

  return (
    <>
      <section
        id="programas"
        className="relative overflow-hidden py-20 sm:py-24"
      >
        <div className="container-guarida relative z-10">
          {/* Encabezado */}
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-guarida-sky">
              Elegí tu camino
            </p>

            <h2 className="mb-5 text-3xl font-spiritual leading-tight text-white sm:text-5xl md:text-5xl">
              Programas de{" "}
              <span className="text-guarida-sky">Transformación</span>
            </h2>

            <p className="text-base leading-relaxed text-white/75 sm:text-lg">
              Procesos profundos para volver a vos, a tu ritmo.
            </p>
          </div>

          {/* Tarjetas */}
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-8">
            {programs.map((program) => {
              const slug = getProgramSlug(program);
              const badge = PROGRAM_BADGES[slug] ?? null;
              const imageUrl = getProgramImage(program);

              const durationLabel = formatAccessDuration(
                program.accessDurationMonths,
              );

              return (
                <article
                  key={program.href}
                  className="
                    group relative flex h-full flex-col
                    overflow-hidden rounded-[1.75rem]
                    border border-white/20
                    bg-violet-50
                    shadow-[0_20px_60px_rgba(0,0,0,0.22)]
                    transition-all duration-300
                    hover:-translate-y-1
                    hover:shadow-[0_28px_70px_rgba(0,0,0,0.32)]
                  "
                >
                  {/* Imagen principal */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-guarida-dark-violet">
                    <Image
                      src={imageUrl}
                      alt={program.title}
                      fill
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="
                        object-cover
                        transition-transform duration-700
                        group-hover:scale-105
                      "
                    />

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-guarida-violet/25 via-transparent to-transparent"
                    />

                    {/* Insignia */}
                    {badge && (
                      <div className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-linear-to-r from-guarida-violet to-guarida-fuchsia px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-lg sm:left-6 sm:top-6">
                        <span aria-hidden="true">★</span>
                        {badge}
                      </div>
                    )}
                  </div>

                  {/* Contenido */}
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    {/* Categoría y precio */}
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-guarida-fuchsia sm:text-xs">
                        Programa de acompañamiento
                      </span>

                      {program.price && (
                        <span className="rounded-full border border-guarida-fuchsia/15 bg-white/80 px-3 py-1.5 text-sm font-semibold text-guarida-violet">
                          {formatPrice(
                            program.price.amount,
                            program.price.currency,
                          )}
                        </span>
                      )}
                    </div>

                    {/* Nombre */}
                    <h3 className="mb-3 text-2xl font-spiritual leading-tight text-guarida-violet sm:text-3xl">
                      {program.title}
                    </h3>

                    {/* Duración del acceso */}
                    {durationLabel && (
                      <div className="mb-6 flex items-center gap-2 text-sm text-guarida-violet/65">
                        <Clock3 size={16} className="text-guarida-fuchsia" />
                        <span>{durationLabel}</span>
                      </div>
                    )}

                    {/* Separador */}
                    <div className="mb-5 mt-auto border-t border-guarida-violet/10" />

                    {/* Acción */}
                    <button
                      type="button"
                      onClick={() => setSelectedProgram(program)}
                      className="
                        group/button inline-flex w-full items-center
                        justify-center gap-3
                        rounded-full
                        bg-linear-to-r from-guarida-violet to-guarida-fuchsia
                        px-5 py-4
                        text-center text-xs font-bold uppercase
                        tracking-widest text-white
                        shadow-lg shadow-guarida-fuchsia/20
                        transition-all duration-300
                        hover:brightness-110
                        hover:shadow-xl hover:shadow-guarida-fuchsia/30
                        active:scale-[0.98]
                      "
                    >
                      {program.cta}

                      <span
                        aria-hidden="true"
                        className="text-lg transition-transform duration-300 group-hover/button:translate-x-1"
                      >
                        →
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modal compartido */}
      <ProductDetailsModal
        product={selectedProgram}
        onClose={() => setSelectedProgram(null)}
      />
    </>
  );
}
