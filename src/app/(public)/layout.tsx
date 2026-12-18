// src/app/(public)/layout.tsx
import type { Metadata } from "next";
import Header from "@/shared/components/organisms/Header";
import Footer from "@/shared/components/organisms/Footer";
import "../globals.css";
import Image from "next/image";

export const metadata: Metadata = {
  title: "La Guarida del Alma",
  description: "Bienestar holístico y espiritual",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="min-h-screen flex flex-col bg-linear-to-r via-35% from-guarida-violet via-guarida-dark-violet to-guarida-dark-violet text-guarida-violet">
      {/* Decoración ambiental del fondo */}

      {/* <div className="fixed -top-64 left-1/2 h-152 w-152 -translate-x-1/2 rounded-full bg-guarida-fuchsia/10 blur-3xl" /> */}
      <div className="fixed -top-64 left-1/2 h-152 w-152 -translate-x-1/2 rounded-full border border-guarida-sky/6" />
      <div className="fixed -right-64 top-1/4 h-140 w-140 rounded-full border border-guarida-blue/10" />
      <div className="fixed bottom-0 left-1/2 h-64 w-2/3 -translate-x-1/2 rounded-full bg-guarida-violet/10 blur-3xl" />

      <Image
        src="/lights-1.png.webp"
        alt="alma"
        width={550}
        height={550}
        className="aspect-square light-beam-left animate-light-1"
        priority
      />
      <Image
        src="/lights-2.png.webp"
        alt="alma"
        width={550}
        height={550}
        className="aspect-square light-beam-left animate-light-2"
        priority
      />
      <Header />
      {children}
      <Footer />
    </main>
  );
}
