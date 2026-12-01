// src/application/use-cases/review-submission/ReviewSubmissionUseCase.input.dto.ts

import type { UUID, ClerkUserId } from "@/core/entities/shared";

export interface ReviewSubmissionInput {
  submissionId: UUID;
  /** Quien corrige (Clerk ID de Hebe o de un profesor). */
  reviewerId: ClerkUserId;
  feedbackText: string | null;
  /** Nota entera de 1 a 100. */
  score: number;
  // La nota mínima de aprobación ya NO viaja desde el navegador: el caso de uso
  // la obtiene del curso (product_courses.approval_min_score) en el servidor.
}
