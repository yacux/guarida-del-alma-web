// src/app/(public)/components/TestimonyCard.tsx

interface TestimonyCardProps {
  nombre: string;
  foto: string;
  texto: string;
  featured?: boolean;
}

export function TestimonyCard({
  nombre,
  foto,
  texto,
  featured = false,
}: TestimonyCardProps) {
  return (
    <article
      className={`
        relative flex h-[320px] flex-col rounded-[28px]
        border p-7 sm:p-8
        transition-colors duration-300
        ${
          featured
            ? "border-white bg-white text-[#29113A]"
            : "border-white/10 bg-[#240B37]/70 text-white"
        }
      `}
    >
      {/* Comillas decorativas */}
      <span
        aria-hidden="true"
        className={`
          pointer-events-none absolute -top-5 right-6
          select-none font-serif text-[100px] font-bold leading-none
          ${featured ? "text-[#542276]" : "text-white"}
        `}
      >
        “
      </span>

      {/* Persona */}
      <div className="relative z-10 flex items-center gap-4 pr-10">
        <img
          src={foto}
          alt={`Foto de ${nombre}`}
          loading="lazy"
          className="h-16 w-16 shrink-0 rounded-full object-cover"
        />

        <h3 className="text-lg font-medium leading-tight sm:text-xl">
          {nombre}
        </h3>
      </div>

      {/* Testimonio */}
      <p
        className={`
          relative z-10 mt-8 line-clamp-6 flex-1
          text-sm leading-relaxed sm:text-base
          ${featured ? "text-[#352541]/90" : "text-white/85"}
        `}
      >
        “{texto}”
      </p>
    </article>
  );
}
