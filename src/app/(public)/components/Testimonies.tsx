"use client";

import { useState } from "react";
import { TestimonyCard } from "./TestimonyCard";

const testimonios = [
  {
    nombre: "Viviana Giadas",
    foto: "/testimonios/1.jpeg",
    texto:
      "Mi querida Hebe! Gracias por haberme guiado en una sesión tan linda y liberadora. Tu capacidad para ayudarme a llegar a la raíz del conflicto y liberar mis emociones me sorprendió gratamente. Fue muy liberador.",
  },
  {
    nombre: "María Dolores Gimenez",
    foto: "/testimonios/2.jpeg",
    texto:
      "Quiero expresar mi agradecimiento y admiración por el excelente trabajo de Hebe. Su enfoque en la biodescodificación, las 5 leyes biológicas y el coaching me ayudaron a superar conflictos y cambiar creencias que me limitaban. Excelente profesional y persona.",
  },
  {
    nombre: "Selene Tuesta Salazar",
    foto: "/testimonios/3.jpeg",
    texto:
      "Hebe, gracias por las sesiones de coaching. Me ayudaste a identificar creencias limitantes, reconocer mis capacidades y tomar decisiones más alineadas con mis valores. Cada sesión fue un espacio seguro y transformador.",
  },
  {
    nombre: "Ornela Serodino",
    foto: "/testimonios/4.jpeg",
    texto:
      "Siempre voy a estar agradecida con Hebe por acompañarme de una forma amorosa y profesional. Me brindó claridad y me ayudó a encontrar respuestas a los 'para qué' de los síntomas que me generaban malestar. Recomiendo su calidez y guía.",
  },
  {
    nombre: "Lorna Caballero",
    foto: "/testimonios/5.jpeg",
    texto:
      "Estoy muy feliz por el proceso que viví con Hebe. Me sentí muy acompañada y en cada sesión me llevaba herramientas que luego aplicaba en distintas situaciones. Me sirvieron de guía para enfrentar lo que estaba transitando.",
  },
  {
    nombre: "Leonardo Selman",
    foto: "/testimonios/6.jpeg",
    texto:
      "Trabajé con Hebe en sesiones individuales para reconocer trabas, patrones de conducta y emociones. Con herramientas concretas pude visualizar y trabajar esos patrones, ganar confianza y aprender técnicas de descarga y contención emocional.",
  },
  {
    nombre: "María Eugenia Fazio",
    foto: "/testimonios/7.jpeg",
    texto:
      "Desde que conocí a Hebe, he sentido una fuerte conexión con mi cuerpo y mis emociones. Me permitió liberar aquello que por años estuvo reprimido y volver a ser yo misma: niña, mujer, bailarina y soñadora. Cada encuentro es un espacio de libertad y conexión.",
  },
  {
    nombre: "Verónica Alvarez",
    foto: "/testimonios/8.jpeg",
    texto:
      "Gracias Hebe por compartir tu sabiduría. A través de tus prácticas pude trabajar dolencias físicas y emocionales. El taller 'Desata tu voz' fue una experiencia enriquecedora, liberadora y sanadora, donde encontré mi fortaleza y mi poder.",
  },
  {
    nombre: "Andre Romeo",
    foto: "/testimonios/9.jpeg",
    texto:
      "Participé del taller 'Desata tu Voz'. Hebe nos guía en un trabajo profundo que me permitió reconocer dinámicas que no me dejaban expresar lo que sentía. Hoy elijo hacerlo. Gracias por esta toma de conciencia y este impulso hacia el cambio.",
  },
  {
    nombre: "Celina Torres",
    foto: "/testimonios/10.jpeg",
    texto:
      "Mi filosofía holística se nutre con el aporte profesional, humano y práctico de Hebe. Valoro su atención personalizada y las sesiones grupales. Me dio herramientas para expandir mi mente, abrazarme y continuar en paz. Es muy sanador conectar desde la luz.",
  },
];

export interface Testimonio {
  nombre: string;
  foto: string;
  texto: string;
}

interface TestimoniesProps {
  testimonios: Testimonio[];
}

const PAGE_SIZE = 2;

export default function Testimonies() {
  const [currentPage, setCurrentPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(testimonios.length / PAGE_SIZE));

  const startIndex = currentPage * PAGE_SIZE;

  const visibleTestimonios = testimonios.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const prev = () => {
    setCurrentPage((page) => (page === 0 ? totalPages - 1 : page - 1));
  };

  const next = () => {
    setCurrentPage((page) => (page === totalPages - 1 ? 0 : page + 1));
  };

  return (
    <section className=" relative overflow-hidden py-20 sm:py-24 container-guarida mx-auto grid grid-cols-1 gap-10 sm:grid-cols-5">
      {/* Encabezado */}

      <h2 className="col-span-1 sm:col-span-2 text-4xl md:text-5xl leading-tight text-white font-spiritual content-center">
        Lo que dicen quienes me{" "}
        <span className="text-guarida-sky italic">eligieron</span>
      </h2>

      {/* Tarjetas */}
      <div
        key={currentPage}
        className="col-span-1 grid grid-cols-1 gap-6 sm:col-span-3 sm:grid-cols-2"
        aria-live="polite"
      >
        {/* Controles */}
        {totalPages > 1 && (
          <div className="col-span-1 cursor-pointer mt-2 flex items-center justify-center gap-6 sm:col-span-2">
            {/* Anterior */}
            <button
              type="button"
              onClick={prev}
              aria-label="Página anterior"
              className="
              flex h-11 w-11 items-center justify-center rounded-full
              border border-white/30 text-2xl text-white
              transition-all duration-300
              hover:border-sky-300 hover:bg-sky-300/10 hover:text-sky-200
            "
            >
              ←
            </button>

            {/* Indicadores */}
            <div
              className="flex items-center gap-2"
              role="group"
              aria-label="Páginas de testimonios"
            >
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentPage(index)}
                  aria-label={`Ir a la página ${index + 1}`}
                  aria-current={currentPage === index ? "page" : undefined}
                  className={`
                  h-2 rounded-full transition-all duration-300
                  ${
                    currentPage === index
                      ? "w-8 bg-sky-300"
                      : "w-2 bg-white/40 hover:bg-white/70"
                  }
                `}
                />
              ))}
            </div>

            {/* Siguiente */}
            <button
              type="button"
              onClick={next}
              aria-label="Página siguiente"
              className="
              flex h-11 w-11 items-center justify-center rounded-full
              border border-white/30 text-2xl text-white
              transition-all duration-300
              hover:border-sky-300 hover:bg-sky-300/10 cursor-pointer hover:text-sky-200
            "
            >
              →
            </button>
          </div>
        )}
        {visibleTestimonios.map((testimonio, index) => (
          <TestimonyCard
            key={`${testimonio.nombre}-${startIndex + index}`}
            nombre={testimonio.nombre}
            foto={testimonio.foto}
            texto={testimonio.texto}
            featured={index === 0}
          />
        ))}
      </div>
    </section>
  );
}
