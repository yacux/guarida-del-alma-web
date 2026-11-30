// src/application/use-cases/assign-product-to-student/AssignProductToStudentUseCase.input.dto.ts

import type { ClerkUserId, UUID } from "@/core/entities/shared";

export interface AssignProductToStudentInput {
  /** Alumna que recibe el producto (Clerk ID). */
  studentId: ClerkUserId;
  productId: UUID;
  /** Clerk ID de quien asigna (Hebe). Queda en enrollments.enrolled_by. */
  enrolledBy: ClerkUserId;
  /** Nota interna opcional (ej. "pagó en efectivo"). */
  notes?: string;
}
