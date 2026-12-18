// src/application/use-cases/get-student-directory/GetStudentDirectoryUseCase.input.dto.ts

import type { UserRole } from "@/core/entities/shared";
import type { StudentEnrollmentFilter } from "@/core/entities/StudentDirectory";

export interface GetStudentDirectoryInput {
  role: UserRole | null | undefined;
  /** Texto a buscar en el nombre o el email. */
  search?: string | null;
  /** Solo lo respeta el admin: el profesor siempre ve únicamente a sus alumnas. */
  enrollmentFilter?: StudentEnrollmentFilter;
}
