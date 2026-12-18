// src/infrastructure/repositories/supabase-student-directory.repository.ts

import type { SupabaseClient } from "@supabase/supabase-js";
import type { IStudentDirectoryRepository } from "@/core/repositories/IStudentDirectoryRepository";
import type { ClerkUserId } from "@/core/entities/shared";

// Supabase corta cada respuesta en 1000 filas por defecto: se pagina para no
// dejar a nadie fuera (una alumna fuera del conjunto se vería como "sin matrícula").
const PAGE_SIZE = 1000;

export class SupabaseStudentDirectoryRepository implements IStudentDirectoryRepository {
  constructor(private readonly client: SupabaseClient) {}

  async findStudentIdsWithEnrollment(): Promise<ClerkUserId[]> {
    const ids = new Set<ClerkUserId>();

    for (let from = 0; ; from += PAGE_SIZE) {
      const { data, error } = await this.client
        .from("enrollments")
        .select("student_id")
        .order("id", { ascending: true }) // orden estable entre páginas
        .range(from, from + PAGE_SIZE - 1);

      if (error) {
        throw new Error(
          `[StudentDirectoryRepository.findStudentIdsWithEnrollment] ${error.message}`,
        );
      }

      const rows = (data ?? []) as Array<{ student_id: string }>;
      for (const row of rows) ids.add(row.student_id);

      if (rows.length < PAGE_SIZE) break;
    }

    return [...ids];
  }
}
