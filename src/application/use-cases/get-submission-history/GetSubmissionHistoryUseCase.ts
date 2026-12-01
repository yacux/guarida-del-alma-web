// ============================================================
// src/application/use-cases/get-submission-history/GetSubmissionHistoryUseCase.ts
// ============================================================

import type { ISubmissionRepository } from "@/core/repositories/ISubmissionRepository";
import type {
  ModuleSubmission,
  ModuleSubmissionFeedback,
} from "@/core/entities/Submission";
import type { UUID, ClerkUserId } from "@/core/entities/shared";

export interface SubmissionHistoryEntry {
  submission: ModuleSubmission;
  /** null = todavía no corregida (es el intento actual pendiente). */
  feedback: ModuleSubmissionFeedback | null;
  /**
   * Nombre de quien corrigió (Hebe o un profesor). null si no hay corrección
   * o si no se pudo leer su perfil: la UI muestra un texto genérico.
   */
  reviewerName: string | null;
}

export class GetSubmissionHistoryUseCase {
  constructor(private readonly submissionRepository: ISubmissionRepository) {}

  /**
   * Devuelve TODOS los intentos de una alumna para una tarea,
   * ordenados por attempt_number ASC, cada uno con su feedback
   * (o null si aún no fue corregido — el caso del intento actual)
   * y el nombre de quien lo corrigió.
   */
  async execute(
    assignmentId: UUID,
    studentId: ClerkUserId,
  ): Promise<SubmissionHistoryEntry[]> {
    const submissions =
      await this.submissionRepository.findAllByAssignmentAndStudent(
        assignmentId,
        studentId,
      );

    const withFeedback = await Promise.all(
      submissions.map(async (submission) => ({
        submission,
        feedback: await this.submissionRepository.findFeedbackBySubmissionId(
          submission.id,
        ),
      })),
    );

    // Una sola consulta para todos los nombres (hay pocos correctores distintos).
    const reviewerIds = withFeedback
      .map((e) => e.feedback?.reviewerId)
      .filter((id): id is ClerkUserId => Boolean(id));
    const names =
      await this.submissionRepository.findReviewerNames(reviewerIds);

    return withFeedback.map((entry) => ({
      ...entry,
      reviewerName: entry.feedback
        ? (names[entry.feedback.reviewerId] ?? null)
        : null,
    }));
  }
}
