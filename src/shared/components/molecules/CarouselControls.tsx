// Solo maneja la lógica de las flechas y los puntos de un carrusel.

interface CarouselControlsProps {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  color?: "fuchsia" | "sky";
}

export const CarouselControls = ({
  current,
  total,
  onPrev,
  onNext,
  onSelect,
  color = "fuchsia",
}: CarouselControlsProps) => {
  const colorStyles = {
    fuchsia: {
      active: "bg-guarida-fuchsia",
      inactive: "bg-guarida-fuchsia/30 hover:bg-guarida-fuchsia/50",
      arrow:
        "border-guarida-fuchsia/30 text-guarida-fuchsia hover:border-guarida-fuchsia hover:bg-guarida-fuchsia/5",
    },
    sky: {
      active: "bg-guarida-sky",
      inactive: "bg-white/30 hover:bg-white/50",
      arrow:
        "border-white/30 text-white hover:border-guarida-sky hover:bg-white/10",
    },
  };

  const style = colorStyles[color];

  return (
    <>
      {/* Flechas laterales, centradas verticalmente */}
      <div className="pointer-events-none absolute inset-0 z-20">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Elemento anterior"
          className={`
            pointer-events-auto
            absolute left-3 top-1/2 -translate-y-1/2
            flex h-11 w-11 items-center justify-center
            rounded-full border
            bg-white/80 shadow-md backdrop-blur-sm
            text-lg transition-all duration-200
            hover:scale-110
            cursor-pointer
            ${style.arrow}
          `}
        >
          ←
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Elemento siguiente"
          className={`
            pointer-events-auto
            absolute right-3 top-1/2 -translate-y-1/2
            flex h-11 w-11 items-center justify-center
            rounded-full border
            bg-white/80 shadow-md backdrop-blur-sm
            text-lg transition-all duration-200
            hover:scale-110
            cursor-pointer
            ${style.arrow}
          `}
        >
          →
        </button>
      </div>

      {/* Puntitos debajo del carrusel */}
      <div className="absolute left-1/2 top-full z-20 mt-6 flex -translate-x-1/2 items-center justify-center gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-label={`Ir al elemento ${i + 1}`}
            aria-selected={i === current}
            onClick={() => onSelect(i)}
            className={`
              h-2 rounded-full transition-all duration-300
              ${i === current ? `w-8 ${style.active}` : `w-2 ${style.inactive}`}
            `}
          />
        ))}
      </div>
    </>
  );
};
