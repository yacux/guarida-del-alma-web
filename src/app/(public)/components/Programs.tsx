import Link from "next/link";
import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import type { Product } from "@/core/entities/Product";

interface ProgramHighlight {
  subtitle: string;
  emoji: string;
  badge?: string;
  highlights: string[];
  cta: string;
  theme: {
    wrapper: string;
    subtitle: string;
    list: string;
    check: string;
  };
}

const PROGRAM_UI_CONFIG: Record<string, ProgramHighlight> = {
  "programa-flor-de-loto": {
    subtitle: "Semestre de introspección",
    emoji: "🪷",
    highlights: [
      "6 meses de acceso a cursos y talleres incluidos",
      "Sesiones individuales 1 a 1 y encuentro semestral",
      "Acompañamiento profundo a tu ritmo",
    ],
    cta: "Ver programa Flor de Loto",
    theme: {
      wrapper:
        "border-sky/10 bg-linear-to-b from-guarida-dark-violet to-transparent backdrop-blur-sm transition-all hover:border-guarida-sky/40",
      subtitle: "text-guarida-sky",
      list: "text-white/80",
      check: "text-guarida-sky",
    },
  },
  "programa-ave-fenix": {
    subtitle: "Un año de renacimiento",
    emoji: "🔥",
    badge: "Más Completo",
    highlights: [
      "12 meses de acceso completo a toda la plataforma",
      "Certificado de Danza Terapeuta Shaumbra + 12 sesiones 1 a 1",
      "Encuentros mensuales y de profundización incluidos",
    ],
    cta: "Ver programa Ave Fénix",
    theme: {
      wrapper:
        "border-guarida-violet bg-linear-to-b from-guarida-violet/60 to-transparent shadow-2xl shadow-guarida-violet/20",
      subtitle: "text-guarida-fuchsia",
      list: "text-white/90",
      check: "text-guarida-fuchsia",
    },
  },
};

const FALLBACK_THEME = {
  wrapper:
    "border-guarida-violet/40 bg-linear-to-b from-guarida-dark-violet to-transparent backdrop-blur-sm transition-all hover:border-guarida-fuchsia/40",
  subtitle: "text-guarida-sky",
  list: "text-white/85",
  check: "text-guarida-fuchsia",
};

function getProgramConfig(product: Product): ProgramHighlight {
  return (
    PROGRAM_UI_CONFIG[product.slug] ?? {
      subtitle: "Programa integral",
      emoji: "✨",
      highlights: ["Acceso extendido y acompañamiento guiado"],
      cta: "Ver programa",
      theme: FALLBACK_THEME,
    }
  );
}

export default async function TransformationPrograms() {
  const supabase = await createSupabaseServerClient();
  const productRepository = new SupabaseProductRepository(supabase);
  const allActiveProducts = await productRepository.findAllActive();

  const programs = allActiveProducts.filter(
    (product) => product.productType === "program",
  );

  return (
    <section className="container-guarida py-20" id="programas">
      <div className="text-center mb-16">
        <p className="text-guarida-sky text-sm tracking-[0.3em] uppercase mb-4">
          Elegí tu camino
        </p>
        <h2 className="text-4xl md:text-5xl font-spiritual text-white">
          Programas de Transformación
        </h2>
        <br />
        <p className="text-white/90 text-lg">
          Paquetes estrella con cursos, talleres y mayor tiempo de acceso
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {programs.map((program) => {
          const config = getProgramConfig(program);
          const formattedPrice = `$${(program.priceArs ?? 0).toFixed(2)}`;

          return (
            <div
              key={program.id}
              className={`relative group p-8 rounded-3xl border flex flex-col h-full ${config.theme.wrapper}`}
            >
              {config.badge && (
                <div className="absolute -top-4 right-8 bg-linear-to-br from-amber-200 via-white to-amber-200 text-guarida-fuchsia px-6 py-2 rounded-full uppercase tracking-tighter font-semibold text-xs sm:text-sm">
                  {config.badge}
                </div>
              )}

              <div className="mb-6">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider mb-2">
                  <span className={config.theme.subtitle}>Programa</span>
                  <span className="text-white/80">{formattedPrice}</span>
                </div>

                <h3 className="text-3xl sm:text-4xl font-spiritual text-white mb-2 flex justify-between items-start">
                  <span>{program.name}</span>
                  <span className="text-4xl block">{config.emoji}</span>
                </h3>

                <p
                  className={`text-sm uppercase tracking-widest ${config.theme.subtitle}`}
                >
                  {config.subtitle}
                </p>
              </div>

              <p className="text-white/85 text-sm md:text-base leading-relaxed mb-6">
                {program.shortDescription ?? program.description ?? ""}
              </p>

              <ul
                className={`space-y-3 mb-10 grow text-sm md:text-base ${config.theme.list}`}
              >
                {config.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className={config.theme.check}>✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={`/programas/${program.slug}`}
                className="w-full text-center py-4 rounded-xl bg-linear-to-r from-guarida-violet to-guarida-fuchsia text-white font-bold hover:brightness-110 transition-all uppercase tracking-widest text-xs shadow-lg shadow-guarida-fuchsia/20"
              >
                {config.cta}
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
