// ============================================================
// src/app/(dashboard)/aula-virtual/[slug]/layout.tsx
//
// Guarda de acceso para TODO lo que cuelga de /aula-virtual/<producto>:
//   • sin acceso al producto  → 404 (la página "no existe" para esa persona);
//   • acceso vencido          → se la lleva a renovar en /comprar/<producto>;
//   • Hebe                    → entra a cualquier producto (previsualizar);
//   • profesor                → solo a los que enseña.
// Los contenidos siguen protegidos además por RLS.
// ============================================================
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { SupabaseAccessRepository } from "@/infrastructure/repositories/supabase-access.repository";
import { SupabaseProfessorProductRepository } from "@/infrastructure/repositories/supabase-professor-product.repository";
import { GetProductViewAccessUseCase } from "@/application/use-cases/get-product-view-access/GetProductViewAccessUseCase";

interface Props {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function ProductAccessLayout({ children, params }: Props) {
  const { slug } = await params;

  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/login");

  const client = await createSupabaseServerClient();

  const product = await new SupabaseProductRepository(client).findBySlug(slug);
  if (!product) notFound();

  const access = await new GetProductViewAccessUseCase(
    new SupabaseAccessRepository(client),
    new SupabaseProfessorProductRepository(client),
  ).execute({
    userId,
    role: sessionClaims?.metadata?.role,
    productId: product.id,
  });

  if (access === "none") notFound();
  if (access === "expired") redirect(`/comprar/${slug}`);

  return <>{children}</>;
}
