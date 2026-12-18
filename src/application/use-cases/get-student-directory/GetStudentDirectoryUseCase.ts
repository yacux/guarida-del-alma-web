// ============================================================
// src/application/use-cases/get-student-directory/GetStudentDirectoryUseCase.ts
//
// Listado de alumnas del admin.
//
//   • Hebe (admin): TODAS las alumnas, también las que no tienen ninguna
//     matrícula, con filtro "con / sin matrícula" y búsqueda por nombre o email.
//   • Profesor: solo las alumnas que cursan los productos que enseña. Lo decide
//     RLS (no puede leer perfiles de alumnas sin acceso a sus productos), así
//     que NUNCA aparecen las alumnas sin matrícula. El filtro de matrícula se
//     ignora para él y no se informa si tienen matrícula.
//   • Cualquier otro rol: nada.
// ============================================================

import type { IProfileRepository } from "@/core/repositories/IProfileRepository";
import type { IStudentDirectoryRepository } from "@/core/repositories/IStudentDirectoryRepository";
import {
  matchesSearch,
  type StudentDirectoryEntry,
} from "@/core/entities/StudentDirectory";
import type { GetStudentDirectoryInput } from "./GetStudentDirectoryUseCase.input.dto";

export class GetStudentDirectoryUseCase {
  constructor(
    private readonly profileRepository: IProfileRepository,
    private readonly directoryRepository: IStudentDirectoryRepository,
  ) {}

  async execute(
    input: GetStudentDirectoryInput,
  ): Promise<StudentDirectoryEntry[]> {
    if (input.role !== "admin" && input.role !== "professor") return [];

    // Las más recientes primero. RLS decide a quiénes puede ver cada rol.
    const students = await this.profileRepository.findAllStudents();
    const searched = students.filter((p) => matchesSearch(p, input.search));

    // Profesor: sin información de matrículas ni filtro por matrícula.
    if (input.role === "professor") {
      return searched.map((profile) => ({ profile, hasEnrollment: null }));
    }

    // Admin
    const withEnrollment = new Set(
      await this.directoryRepository.findStudentIdsWithEnrollment(),
    );
    const entries = searched.map((profile) => ({
      profile,
      hasEnrollment: withEnrollment.has(profile.id),
    }));

    switch (input.enrollmentFilter) {
      case "with":
        return entries.filter((e) => e.hasEnrollment);
      case "without":
        return entries.filter((e) => !e.hasEnrollment);
      default:
        return entries;
    }
  }
}
