// src/app/admin/alumnos/page.tsx
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { SupabaseProfileRepository } from "@/infrastructure/repositories/supabase-profile.repository";
import { SupabaseStudentDirectoryRepository } from "@/infrastructure/repositories/supabase-student-directory.repository";
import { GetStudentDirectoryUseCase } from "@/application/use-cases/get-student-directory/GetStudentDirectoryUseCase";
import { parseEnrollmentFilter } from "@/core/entities/StudentDirectory";
import { StudentsListView } from "./_components/StudentsListView";

interface Props {
  searchParams: Promise<{ q?: string; matricula?: string }>;
}

export default async function AlumnosPage({ searchParams }: Props) {
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  const role = sessionClaims?.metadata?.role;
  const { q, matricula } = await searchParams;

  const search = (q ?? "").trim().slice(0, 100);
  const filter = parseEnrollmentFilter(matricula);

  const client = await createSupabaseServerClient();
  const entries = await new GetStudentDirectoryUseCase(
    new SupabaseProfileRepository(client),
    new SupabaseStudentDirectoryRepository(client),
  ).execute({ role, search, enrollmentFilter: filter });

  const isAdmin = role === "admin";

  return (
    <StudentsListView
      entries={entries}
      isAdmin={isAdmin}
      search={search}
      // El profesor no tiene filtro por matrícula: si lo manipula en la URL se ignora.
      filter={isAdmin ? filter : "all"}
    />
  );
}
