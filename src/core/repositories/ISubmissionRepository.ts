// ============================================================
// src/core/repositories/ISubmissionRepository.ts
// ============================================================

import type {
  ModuleSubmission,
  ModuleSubmissionFeedback,
  CreateModuleSubmissionInput,
  CreateModuleSubmissionFeedbackInput,
} from "../entities/Submission";
import type { UUID } from "../entities/shared";
import type { ClerkUserId } from "../entities/shared";
import type { SubmissionStatus } from "../entities/shared";
import type { ISODateString } from "../entities/shared";

/**
 * Read-model compuesto para la cola de corrección (Hebe y los profesores).
 *
 * NO es una entidad de dominio — es una proyección de consulta
 * que combina Submission + Assignment + Module + Course + Profile
 * en una sola forma, para evitar N+1 queries en la UI de admin.
 *
 * Vive acá (junto al repositorio) y no en core/entities porque
 * describe exactamente lo que este método promete devolver,
 * no un concepto de negocio persistible.
 */
export interface SubmissionReviewItem {
  submissionId: UUID;
  assignmentId: UUID;
  assignmentTitle: string;
  moduleId: UUID;
  moduleTitle: string;
  courseId: UUID;
  courseName: string;
  /** Nota mínima (1-100) para que la entrega se considere aprobada. */
  approvalMinScore: number;
  studentId: ClerkUserId;
  studentEmail: string;
  studentUsername: string;
  attemptNumber: number;
  answers: string[];
  submittedAt: ISODateString;
  status: SubmissionStatus;
}

/**
 * Resultado de intentar corregir una entrega.
 *
 *  - created:          la corrección quedó guardada.
 *  - already_reviewed: otra persona (Hebe u otro profesor) corrigió primero.
 *                      La base lo garantiza con UNIQUE(submission_id): aunque
 *                      dos personas corrijan en el mismo instante, solo una gana.
 *  - forbidden:        RLS rechazó la escritura (no es admin ni profesor de ese
 *                      producto, o intentó firmar a nombre de otra persona).
 */
export type CreateFeedbackResult =
  | { status: "created"; feedback: ModuleSubmissionFeedback }
  | { status: "already_reviewed" }
  | { status: "forbidden" };

export interface ISubmissionRepository {
  findLatestByAssignmentAndStudent(
    assignmentId: UUID,
    studentId: ClerkUserId,
  ): Promise<ModuleSubmission | null>;

  findAllByAssignmentAndStudent(
    assignmentId: UUID,
    studentId: ClerkUserId,
  ): Promise<ModuleSubmission[]>;

  findFeedbackBySubmissionId(
    submissionId: UUID,
  ): Promise<ModuleSubmissionFeedback | null>;

  createSubmission(
    input: CreateModuleSubmissionInput,
  ): Promise<ModuleSubmission>;

  /**
   * Todas las entregas pendientes de corrección
   * (status = 'pending_review' | 'recovery_pending'), con el contexto
   * necesario para revisarlas sin navegar entrega por entrega.
   *
   * Ordenadas por submitted_at ASC (las más antiguas primero — cola justa).
   *
   * El alcance lo decide RLS, no este método:
   *   - Hebe (admin) ve la cola de toda la plataforma.
   *   - Un profesor ve solo las entregas de los productos que tiene asignados.
   */
  findAllPendingReview(): Promise<SubmissionReviewItem[]>;

  /**
   * Una entrega puntual con su contexto, en CUALQUIER estado (pendiente o ya
   * corregida), o null si no existe o RLS no se la deja ver a quien consulta
   * (por ejemplo, la entrega de un producto que el profesor no tiene asignado:
   * indistinguible de una inexistente, para no filtrar información).
   *
   * Incluye approvalMinScore: la nota mínima se decide en el servidor a partir
   * del curso, nunca se confía en un valor enviado desde el navegador.
   */
  findReviewItemById(submissionId: UUID): Promise<SubmissionReviewItem | null>;

  /**
   * Nombres para mostrar de quienes corrigieron (Hebe, profesores), por
   * Clerk ID. Los IDs que no se puedan leer simplemente no aparecen.
   */
  findReviewerNames(
    reviewerIds: ClerkUserId[],
  ): Promise<Record<ClerkUserId, string>>;

  /**
   * Crea la corrección de una entrega.
   * El trigger fn_update_submission_status actualiza automáticamente el
   * status de la submission en la DB (con SECURITY DEFINER, para que también
   * funcione cuando corrige un profesor).
   */
  createFeedback(
    input: CreateModuleSubmissionFeedbackInput,
  ): Promise<CreateFeedbackResult>;
}
