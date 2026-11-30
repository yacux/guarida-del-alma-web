"use client";

import { useState } from "react";
import Link from "next/link";
import GlassCard from "./GlassCard";
import {
  ChevronDown,
  Check,
  Dna,
  Shell,
  BrainCircuit,
  ShieldHalf,
  Activity,
} from "lucide-react";

const paraQuien = [
  "Repetís patrones en tus relaciones o te encontrás estancado en tu crecimiento personal.",
  "Atravesás dolencias físicas que no ceden y buscás comprender su origen emocional.",
  "Sobreviviste a vínculos tóxicos o abusivos y necesitás herramientas reales para volver a confiar en vos.",
  "Deseás vivir con mayor coherencia, paz interior y una conexión más fluida con la vida y con los demás.",
];

const herramientas = [
  {
    nombre: "Biodescodificación",
    descripcion:
      "Exploramos el sentido biológico de tus síntomas para desactivar los programas inconscientes que afectan tu salud.",
    icon: Dna,
  },
  {
    nombre: "Hipnoterapia",
    descripcion:
      "Accedemos al subconsciente para reprogramar creencias limitantes y sanar memorias profundas.",
    icon: Shell,
  },
  {
    nombre: "Coaching Ontológico con PNL",
    descripcion:
      "Transformamos tu lenguaje y tus juicios para que diseñes tu futuro desde el amor propio, con asertividad y sin culpa.",
    icon: BrainCircuit,
  },
  {
    nombre: "Acompañamiento en Abuso Narcisista",
    descripcion:
      "Un espacio especializado y empático para reconstruir la autoestima, establecer límites y salir del ciclo de manipulación.",
    icon: ShieldHalf,
  },
  {
    nombre: "Danza Terapia",
    descripcion:
      "Usamos el movimiento consciente liberando emociones atrapadas en el cuerpo y recuperar el gozo de habitar tu propia piel.",
    icon: Activity,
  },
];

export default function SpaceForYou() {
  const [active, setActive] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setActive((prev) => (prev === index ? null : index));
  };

  return (
    <section className="text-guarida-violet relative py-16 bg-violet-50 overflow-hidden">
      {/* Glow ambiental sutil usando los mismos colores */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-guarida-fuchsia/5 blur-3xl" />

      <div className="container-guarida mx-auto px-4 sm:px-8 relative z-10">
        {/* Header */}

        <h2 className="mb-10 text-3xl sm:text-4xl md:text-5xl font-spiritual leading-snug md:leading-tight mx-auto max-w-4xl text-guarida-violet">
          Si te resuena, estás en el{" "}
          <span className="italic text-guarida-fuchsia">lugar indicado.</span>
        </h2>

        {/* Grid principal (mismo ancho de contenido) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-stretch">
          {/* COLUMNA IZQUIERDA: Si sentís que... */}
          <div className="rounded-3xl bg-white/75 backdrop-blur-sm border border-guarida-violet/10 p-7 sm:p-9 shadow-xl shadow-guarida-violet/5 flex flex-col justify-between">
            <div>
              <div className="mb-8 pb-5 border-b border-guarida-violet/10">
                <p className="text-guarida-fuchsia block text-xs tracking-[0.25em] uppercase font-semibold mb-1">
                  Identificación
                </p>
                <h3 className="text-2xl font-spiritual text-guarida-violet">
                  Si sentís que...
                </h3>
              </div>

              <ul className="space-y-4">
                {paraQuien.map((item, index) => (
                  <li
                    key={index}
                    className="group flex items-start gap-3.5 p-3.5 rounded-2xl transition-colors duration-300 hover:bg-violet-50/80"
                  >
                    <span className="mt-0.5 w-6 h-6 rounded-full bg-guarida-sky/15 text-guarida-sky flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                      <Check size={14} strokeWidth={2.75} />
                    </span>
                    <p className="text-guarida-violet/80 text-sm sm:text-[15px] leading-relaxed">
                      {item}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* COLUMNA DERECHA: Podemos trabajarlo con... */}
          <div className="rounded-3xl bg-white/75 backdrop-blur-sm border border-guarida-violet/10 p-7 sm:p-9 shadow-xl shadow-guarida-violet/5 flex flex-col justify-between">
            <div>
              <div className="mb-8 pb-5 border-b border-guarida-violet/10">
                <p className="text-guarida-fuchsia text-xs block tracking-[0.25em] uppercase font-semibold mb-1">
                  Abordaje integral
                </p>
                <h3 className="text-2xl font-spiritual text-guarida-violet">
                  Podemos trabajarlo con...
                </h3>
              </div>

              {/* Versión Móvil: Carrusel de GlassCards + CTA */}
              <div className="w-full md:hidden">
                <div className="flex overflow-x-auto gap-4 pb-6 snap-x">
                  {herramientas.map((h, i) => {
                    const IconComponent = h.icon;
                    return (
                      <div key={`${h.nombre}-${i}`} className="snap-center">
                        <GlassCard
                          icon={
                            <IconComponent
                              className="text-guarida-fuchsia"
                              strokeWidth={1.25}
                            />
                          }
                          title={h.nombre}
                        />
                      </div>
                    );
                  })}
                </div>

                <Link
                  href="/contacto"
                  className="block text-center w-full mt-6 py-3.5 bg-guarida-fuchsia text-white rounded-full text-xs font-semibold tracking-widest uppercase shadow-md shadow-guarida-fuchsia/20 transition hover:brightness-110"
                >
                  Contacto
                </Link>
              </div>

              {/* Versión Escritorio: Acordeón limpio con íconos reales */}
              <ul className="space-y-3 hidden md:block">
                {herramientas.map((h, i) => {
                  const IconComponent = h.icon;
                  const isOpen = active === i;

                  return (
                    <li
                      key={`${h.nombre}-desktop-${i}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => toggleItem(i)}
                      className={`rounded-2xl border p-4 transition-all duration-300 cursor-pointer ${
                        isOpen
                          ? "bg-violet-50/90 border-guarida-fuchsia/25 shadow-xs"
                          : "bg-transparent border-transparent hover:bg-violet-50/50 hover:border-guarida-violet/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300 ${
                              isOpen
                                ? "bg-guarida-fuchsia text-white"
                                : "bg-guarida-fuchsia/10 text-guarida-fuchsia"
                            }`}
                          >
                            <IconComponent size={18} strokeWidth={1.5} />
                          </span>

                          <span
                            className={`text-sm sm:text-[15px] font-medium transition-colors duration-300 ${
                              isOpen
                                ? "text-guarida-fuchsia"
                                : "text-guarida-violet/85"
                            }`}
                          >
                            {h.nombre}
                          </span>
                        </div>

                        <ChevronDown
                          size={16}
                          className={`text-guarida-violet/50 shrink-0 transition-transform duration-300 ${
                            isOpen ? "rotate-180 text-guarida-fuchsia" : ""
                          }`}
                        />
                      </div>

                      <div
                        className={`grid transition-all duration-300 ease-in-out ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100 mt-3"
                            : "grid-rows-[0fr] opacity-0 mt-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="text-guarida-violet/75 text-sm leading-relaxed pl-12.5">
                            {h.descripcion}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
