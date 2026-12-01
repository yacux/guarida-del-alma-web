// ============================================================
// src/application/use-cases/get-submission-review-item/GetSubmissionReviewItemUseCase.ts
//
// Una entrega puntual con su contexto (en cualquier estado).
// null = no existe, o RLS no se la deja ver a quien consulta (por ejemplo, un
// profesor pidiendo una entrega de un producto que no tiene asignado).
// ============================================================

import type {
  ISubmissionRepository,
  SubmissionReviewItem,
} from "@/core/repositories/ISubmissionRepository";
import type { UUID } from "@/core/entities/shared";

export class GetSubmissionReviewItemUseCase {
  constructor(private readonly submissionRepository: ISubmissionRepository) {}

  async execute(submissionId: UUID): Promise<SubmissionReviewItem | null> {
    return this.submissionRepository.findReviewItemById(submissionId);
  }
}
