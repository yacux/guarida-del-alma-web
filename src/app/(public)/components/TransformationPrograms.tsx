import Link from "next/link";
import Image from "next/image";
import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import type { Product } from "@/core/entities/Product";

const PROGRAM_BADGES: Record<string, string> = {
  "programa-ave-fenix": "Más Completo",
};

const DEFAULT_PROGRAM_IMAGES: Record<string, string> = {
  "programa-flor-de-loto": "/services/flor-de-loto.png",
  "programa-ave-fenix": "/services/ave-fenix.png",
};

function getProgramImage(program: Product): string {
  if (program.coverImageUrl) {
    return program.coverImageUrl;
  }
  return DEFAULT_PROGRAM_IMAGES[program.slug] ?? "/logo.jpg";
}

export default async function TransformationPrograms() {
  const supabase = await createSupabaseServerClient();
  const productRepository = new SupabaseProductRepository(supabase);
  const allProducts = await productRepository.findAllActive();

  const programs = allProducts.filter(
    (product) => product.productType === "program",
  );

  if (programs.length === 0) {
    return null;
  }

  return (
    <section className="container-guarida py-20" id="programas">
      <div className="text-center mb-10">
        <p className="text-guarida-sky text-sm tracking-[0.3em] uppercase mb-4">
          Elegí tu camino
        </p>
        <h2 className="text-4xl md:text-5xl font-spiritual text-white">
          Programas de Transformación
        </h2>
        <br />
        <p className="text-white/90 text-lg">
          Incluyen cursos y talleres juntos para que empieces como necesites
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {programs.map((program, index) => {
          const isFeatured =
            index === programs.length - 1 ||
            Boolean(PROGRAM_BADGES[program.slug]);
          const badge = PROGRAM_BADGES[program.slug] ?? null;
          const imageUrl = getProgramImage(program);
          const description =
            program.description ?? program.shortDescription ?? "";
          const formattedPrice = `$${(program.priceArs ?? 0).toFixed(2)}`;

          return (
            <div
              key={program.id}
              className={`relative group p-8 rounded-3xl border flex flex-col h-full transition-all ${
                isFeatured
                  ? "border-guarida-violet bg-linear-to-b from-guarida-violet/60 to-transparent shadow-2xl shadow-guarida-violet/20"
                  : "border-sky/10 bg-linear-to-b from-guarida-dark-violet to-transparent backdrop-blur-sm hover:border-guarida-sky/40"
              }`}
            >
              {badge && (
                <div className="absolute -top-4 right-8 bg-linear-to-br from-amber-200 via-white to-amber-200 text-guarida-fuchsia px-6 py-2 rounded-full uppercase tracking-tighter font-semibold text-xs sm:text-sm shadow">
                  {badge}
                </div>
              )}

              <div className="mb-6">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-widest mb-2">
                  <span
                    className={
                      isFeatured ? "text-guarida-fuchsia" : "text-guarida-sky"
                    }
                  >
                    Programa
                  </span>
                  <span className="text-white/80">{formattedPrice}</span>
                </div>

                <h3 className="text-3xl sm:text-4xl font-spiritual text-white mb-2 flex items-center justify-between gap-3">
                  <span>{program.name}</span>
                </h3>
              </div>

              <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 aspect-video relative bg-guarida-dark">
                <Image
                  src={imageUrl}
                  alt={program.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <p className="text-white/85 text-base leading-relaxed mb-10 grow">
                {description}
              </p>

              <Link
                href={`/programas/${program.slug}`}
                className="w-full text-center py-4 rounded-xl bg-linear-to-r from-guarida-violet to-guarida-fuchsia text-white font-bold hover:brightness-110 transition-all uppercase tracking-widest text-xs shadow-lg shadow-guarida-fuchsia/20"
              >
                {isFeatured ? "Comenzar mi transformación" : "Más información"}
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
