import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Hero from "./components/Hero";
import MyCoursesAndWorkshops from "./components/MyCoursesAndWorkshops";
import Testimonies from "./components/Testimonies";
// import FeaturedProducts from "./components/FeaturedProducts";
import SpaceForYou from "./components/SpaceForYou";
import TransformationPrograms from "./components/TransformationPrograms";

export const metadata: Metadata = {
  title: "La Guarida del Alma | Bienestar, Coaching y Sanación Integral",
  description:
    "Acompañamiento holístico con Hebe: coaching mente-cuerpo-emociones, PNL, bioneuroemoción, danza terapia e hipnosis. Transformá tu bienestar desde adentro.",
  openGraph: {
    title: "La Guarida del Alma",
    description:
      "Coaching, bienestar y sanación integral. Un espacio para transformar tu vida desde adentro.",
    url: "https://laguaridadelalma.com",
    siteName: "La Guarida del Alma",
    locale: "es_AR",
    type: "website",
  },
};

export default function Home() {
  return (
    <main className="font-sans">
      {/* ── 1. HERO ──────────────────────────────────────────────── */}
      <Hero />

      {/* ── ¿ESTE ESPACIO ES PARA VOS? ─────────────────────── */}
      <SpaceForYou />

      {/* ── . SOBRE HEBE ───────────────────────────────────────── */}
      <section
        id="sobre-hebe"
        className="relative py-20 overflow-hidden"
        aria-label="Sobre Hebe"
      >
        <div className="container-guarida relative z-10 text-center md:text-start">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
            {/* Foto */}
            <div className="col-span-1 my-auto space-y-4 sm:space-y-8">
              <div className="mr-auto relative rounded-2xl bg-linear-to-br from-transparent to-guarida-fuchsia/20 py-2">
                {/* Foto para desktop*/}
                <div className="mx-auto relative w-72 sm:w-80 sm:h-105 rounded-2xl overflow-hidden border border-guarida-violet/10 hidden lg:block">
                  <Image
                    src="/hebeVertical2.jpeg"
                    alt="Hebe, coach de bienestar integral en La Guarida del Alma"
                    className="object-cover object-top"
                    width={702}
                    height={1000}
                    priority
                  />
                </div>
                {/* Foto para mobile*/}
                <div className="mx-auto relative w-full aspect-video rounded-2xl overflow-hidden border border-guarida-violet/10 lg:hidden">
                  <Image
                    src="/hebeHorizontal3.jpeg"
                    alt="Hebe, coach de bienestar integral"
                    className="block w-full h-full object-cover"
                    sizes="100vw"
                    width={1500}
                    height={1000}
                    priority
                  />
                </div>

                <div className="absolute -bottom-3 -right-3 bg-guarida-violet/74 rounded-2xl px-4 py-2 shadow-lg shadow-guarida-violet/20">
                  <p className="text-white text-xs tracking-widest uppercase">
                    Agente de cambio
                  </p>
                </div>
              </div>
            </div>

            {/* Texto */}
            <div className="col-span-1 order-1 sm:col-span-2 space-y-10">
              {/* Encabezado */}
              <h2 className="text-4xl sm:text-5xl font-spiritual mb-6 leading-tight text-white">
                Hola, soy Hebe
              </h2>
              <div className="text-white/90 ">
                {/* Párrafo 1 simplificado para mobile */}
                <p className="text-lg leading-relaxed mb-4 md:hidden">
                  Transformé el concepto de <strong>"Guarida"</strong>, un
                  rincón de calma en mi hogar, en un espacio de sanación para
                  vos.
                </p>
                {/* Versión completa para desktop */}
                <p className="text-lg leading-relaxed mb-4 hidden md:block">
                  En mi hogar siempre llamamos <strong>"Guarida"</strong> a ese
                  rincón de protección y calma. <br /> Hoy transformé ese
                  concepto en un espacio de sanación para vos.
                </p>

                {/* Párrafo 2 simplificado para mobile */}
                <p className="leading-relaxed md:hidden">
                  Mi <strong>misión</strong> es acompañarte a
                  <strong> tomar conciencia</strong> de que la sanación comienza
                  al descubrir el mensaje de tus síntomas.
                </p>
                {/* Versión completa para desktop */}
                <p className="leading-relaxed hidden md:block">
                  Mi <strong>misión</strong> es acompañarte a
                  <strong> tomar conciencia</strong>. Creo firmemente que la
                  sanación comienza cuando descubrimos el mensaje que nos envían
                  nuestros síntomas y nuestras trabas emocionales.
                </p>
                <br />

                {/* Párrafo 3 oculto por completo en mobile */}
                <p className="leading-relaxed hidden md:block">
                  Para llegar a la <strong>raíz de lo que te detiene</strong>,
                  integro diversas herramientas que trabajan de manera profunda
                  a nivel mental, emocional, corporal y espiritual.
                </p>
              </div>

              {/* Cita destacada */}
              <blockquote className="border-l-2 border-white/30 pl-6">
                <p className="font-spiritual text-xl sm:text-2xl text-white/80 italic leading-snug">
                  "La sanación comienza cuando descubrimos el conflicto detrás
                  del conflicto."
                </p>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* ── CURSOS y TALLERES ───────────────────────────────── */}
      <MyCoursesAndWorkshops />

      {/* ── PROGRAMAS DE TRANSFORMACIÓN ─────────────────────── */}
      <TransformationPrograms />

      {/* ── 6. ACOMPAÑAMIENTO INDIVIDUAL ───────────────────────── */}
      <section
        className="relative py-16 text-center overflow-hidden bg-violet-50 text-guarida-violet"
        aria-label="Acompañamiento individual"
      >
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-130 aspect-square rounded-full bg-guarida-fuchsia/5 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-guarida relative z-10 max-w-3xl mx-auto px-4 sm:px-8">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/80 border border-guarida-fuchsia/15 text-guarida-fuchsia text-xs font-semibold tracking-[0.25em] uppercase mb-5 shadow-xs">
            Sesiones 1 a 1 con Hebe
          </span>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-spiritual text-guarida-violet mb-6 leading-tight">
            Acompañamiento Individual y{" "}
            <span className="italic text-guarida-fuchsia">
              espacio terapéutico
            </span>
          </h2>

          <p className="text-base sm:text-lg text-guarida-violet/80 mb-5 leading-relaxed">
            Un encuentro uno a uno de terapia holística, bioneuroemoción,
            coaching, PNL e hipnosis para liberar bloqueos emocionales, desatar
            nudos y acompañar tu proceso personal.
          </p>

          <p className="text-xs sm:text-sm text-guarida-violet/65 mb-10 max-w-xl mx-auto leading-relaxed">
            Acompañamiento terapéutico y de bienestar holístico <br /> (no
            reemplaza ni equivale a atención psicológica o psiquiátrica
            clínica).
          </p>

          <Link
            href="/contacto"
            className="inline-block rounded-full bg-guarida-fuchsia text-white px-8 py-4 font-semibold text-xs sm:text-sm tracking-widest uppercase shadow-lg shadow-guarida-fuchsia/20 transition hover:brightness-110 active:scale-95"
          >
            Hablar con Hebe
          </Link>
        </div>
      </section>

      {/* ── PRODUCTOS DESTACADOS ───────────────────────────── */}
      {/* <FeaturedProducts /> */}

      {/* ── TESTIMONIOS ─────────────────────────────────────── */}
      <Testimonies />
    </main>
  );
}
