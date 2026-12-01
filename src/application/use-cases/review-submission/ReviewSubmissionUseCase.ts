// ============================================================
// src/application/use-cases/review-submission/ReviewSubmissionUseCase.ts
// ============================================================

import type { ISubmissionRepository } from "@/core/repositories/ISubmissionRepository";
import type { ReviewSubmissionInput } from "./ReviewSubmissionUseCase.input.dto";
import type { ReviewSubmissionOutput } from "./ReviewSubmissionUseCase.output.dto";

const PENDING_STATUSES = ["pending_review", "recovery_pending"];

export class ReviewSubmissionUseCase {
  constructor(private readonly submissionRepository: ISubmissionRepository) {}

  async execute(input: ReviewSubmissionInput): Promise<ReviewSubmissionOutput> {
    // ── Paso 1: validar rango de score ──────────────────────────
    if (
      !Number.isInteger(input.score) ||
      input.score < 1 ||
      input.score > 100
    ) {
      return { success: false, reason: "invalid_score" };
    }

    // ── Paso 2: cargar la entrega con su contexto ───────────────
    // RLS decide qué ve cada quien: Hebe ve todas; un profesor solo las de
    // sus productos. Una entrega ajena es indistinguible de una inexistente.
    const item = await this.submissionRepository.findReviewItemById(
      input.submissionId,
    );
    if (!item) {
      return { success: false, reason: "not_found" };
    }

    // ── Paso 3: ¿ya fue corregida? (camino rápido) ──────────────
    // No es la garantía: dos personas pueden pasar este chequeo a la vez.
    // La garantía real es UNIQUE(submission_id) en la base (paso 5).
    if (!PENDING_STATUSES.includes(item.status)) {
      return { success: false, reason: "already_reviewed" };
    }

    // ── Paso 4: calcular aprobación EN EL SERVIDOR ──────────────
    // La nota mínima sale del curso, no de lo que mande el navegador.
    const isApproved = input.score >= item.approvalMinScore;

    // ── Paso 5: crear la corrección ─────────────────────────────
    // El trigger fn_update_submission_status actualiza el estado de la entrega.
    // Si dos personas corrigen a la vez, la base deja pasar solo una.
    const result = await this.submissionRepository.createFeedback({
      submissionId: input.submissionId,
      reviewerId: input.reviewerId,
      feedbackText: input.feedbackText,
      score: input.score,
      isApproved,
    });

    switch (result.status) {
      case "created":
        return { success: true, feedback: result.feedback };
      case "already_reviewed":
        return { success: false, reason: "already_reviewed" };
      case "forbidden":
        return { success: false, reason: "forbidden" };
    }
  }
}
