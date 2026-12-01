// ============================================================
// src/infrastructure/repositories/supabase-submission.repository.ts
// ============================================================

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CreateFeedbackResult,
  ISubmissionRepository,
  SubmissionReviewItem,
} from "@/core/repositories/ISubmissionRepository";
import type {
  ModuleSubmission,
  ModuleSubmissionFeedback,
  CreateModuleSubmissionInput,
  CreateModuleSubmissionFeedbackInput,
} from "@/core/entities/Submission";
import type { UUID, ClerkUserId } from "@/core/entities/shared";
import type { SubmissionStatus } from "@/core/entities/shared";

// ── Tipos de fila crudos ─────────────────────────────────────

interface SubmissionRow {
  id: string;
  assignment_id: string;
  student_id: string;
  enrollment_id: string;
  attempt_number: number;
  answers: string[];
  submitted_at: string;
  status: string;
}

interface FeedbackRow {
  id: string;
  submission_id: string;
  reviewer_id: string;
  feedback_text: string | null;
  score: number;
  is_approved: boolean;
  reviewed_at: string;
}

// Códigos de error de PostgreSQL que llegan a través de PostgREST.
const PG_UNIQUE_VIOLATION = "23505";
const PG_INSUFFICIENT_PRIVILEGE = "42501"; // incluye "violates row-level security policy"

// ── Implementación ───────────────────────────────────────────

export class SupabaseSubmissionRepository implements ISubmissionRepository {
  constructor(private readonly client: SupabaseClient) {}

  async findLatestByAssignmentAndStudent(
    assignmentId: UUID,
    studentId: ClerkUserId,
  ): Promise<ModuleSubmission | null> {
    const { data, error } = await this.client
      .from("assignment_submissions")
      .select("*")
      .eq("assignment_id", assignmentId)
      .eq("student_id", studentId)
      .order("attempt_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error)
      throw new Error(
        `[SubmissionRepository.findLatestByAssignmentAndStudent] ${error.message}`,
      );

    return data ? this.submissionRowToDomain(data as SubmissionRow) : null;
  }

  async findAllByAssignmentAndStudent(
    assignmentId: UUID,
    studentId: ClerkUserId,
  ): Promise<ModuleSubmission[]> {
    const { data, error } = await this.client
      .from("assignment_submissions")
      .select("*")
      .eq("assignment_id", assignmentId)
      .eq("student_id", studentId)
      .order("attempt_number", { ascending: true });

    if (error)
      throw new Error(
        `[SubmissionRepository.findAllByAssignmentAndStudent] ${error.message}`,
      );

    return (data ?? []).map((r: SubmissionRow) =>
      this.submissionRowToDomain(r),
    );
  }

  async findFeedbackBySubmissionId(
    submissionId: UUID,
  ): Promise<ModuleSubmissionFeedback | null> {
    const { data, error } = await this.client
      .from("assignment_feedback")
      .select("*")
      .eq("submission_id", submissionId)
      .maybeSingle();

    if (error)
      throw new Error(
        `[SubmissionRepository.findFeedbackBySubmissionId] ${error.message}`,
      );

    return data ? this.feedbackRowToDomain(data as FeedbackRow) : null;
  }

  async createSubmission(
    input: CreateModuleSubmissionInput,
  ): Promise<ModuleSubmission> {
    const { data, error } = await this.client
      .from("assignment_submissions")
      .insert({
        assignment_id: input.assignmentId,
        student_id: input.studentId,
        enrollment_id: input.enrollmentId,
        attempt_number: input.attemptNumber,
        answers: input.answers,
      })
      .select()
      .single();

    if (error)
      throw new Error(
        `[SubmissionRepository.createSubmission] ${error.message}`,
      );

    return this.submissionRowToDomain(data as SubmissionRow);
  }

  // ── Cola de corrección (Hebe y profesores) ───────────────────
  //
  // El alcance lo decide RLS: Hebe ve todo, un profesor solo lo de sus productos.

  async findAllPendingReview(): Promise<SubmissionReviewItem[]> {
    // 1. Submissions pendientes, las más antiguas primero
    const { data: submissionRows, error: subError } = await this.client
      .from("assignment_submissions")
      .select("*")
      .in("status", ["pending_review", "recovery_pending"])
      .order("submitted_at", { ascending: true });

    if (subError)
      throw new Error(
        `[SubmissionRepository.findAllPendingReview] ${subError.message}`,
      );

    return this.buildReviewItems((submissionRows ?? []) as SubmissionRow[]);
  }

  async findReviewItemById(
    submissionId: UUID,
  ): Promise<SubmissionReviewItem | null> {
    const { data, error } = await this.client
      .from("assignment_submissions")
      .select("*")
      .eq("id", submissionId)
      .maybeSingle();

    if (error)
      throw new Error(
        `[SubmissionRepository.findReviewItemById] ${error.message}`,
      );

    // null = no existe, o RLS no se la deja ver a quien consulta.
    if (!data) return null;

    const items = await this.buildReviewItems([data as SubmissionRow]);
    return items[0] ?? null;
  }

  async findReviewerNames(
    reviewerIds: ClerkUserId[],
  ): Promise<Record<ClerkUserId, string>> {
    const ids = [...new Set(reviewerIds)];
    if (ids.length === 0) return {};

    const { data, error } = await this.client
      .from("profiles")
      .select("id, username")
      .in("id", ids);

    if (error)
      throw new Error(
        `[SubmissionRepository.findReviewerNames] ${error.message}`,
      );

    return Object.fromEntries(
      (data ?? []).map((p: { id: string; username: string }) => [
        p.id,
        p.username,
      ]),
    );
  }

  async createFeedback(
    input: CreateModuleSubmissionFeedbackInput,
  ): Promise<CreateFeedbackResult> {
    const { data, error } = await this.client
      .from("assignment_feedback")
      .insert({
        submission_id: input.submissionId,
        reviewer_id: input.reviewerId,
        feedback_text: input.feedbackText,
        score: input.score,
        is_approved: input.isApproved,
      })
      .select()
      .single();

    if (error) {
      // UNIQUE(submission_id): otra persona corrigió primero (incluye el caso
      // de dos correcciones simultáneas: la base deja pasar solo una).
      if (error.code === PG_UNIQUE_VIOLATION) {
        return { status: "already_reviewed" };
      }
      // RLS: no es admin ni profesor de ese producto, o firmó a nombre de otra.
      if (error.code === PG_INSUFFICIENT_PRIVILEGE) {
        return { status: "forbidden" };
      }
      throw new Error(`[SubmissionRepository.createFeedback] ${error.message}`);
    }

    return {
      status: "created",
      feedback: this.feedbackRowToDomain(data as FeedbackRow),
    };
  }

  // ── Armado de items de revisión (compartido) ─────────────────
  //
  // Estrategia: batch fetches por IDs distintos, en vez de un embedding
  // anidado de PostgREST. Es más código pero no depende de que PostgREST
  // infiera correctamente las relaciones FK anidadas (module_assignments →
  // modules → products → product_courses), que puede ser frágil si hay
  // ambigüedad de nombres de constraint.
  //
  // Cada consulta respeta RLS: para un profesor, solo vuelven filas de sus
  // productos (todas esas tablas tienen su policy de profesor).

  private async buildReviewItems(
    submissions: SubmissionRow[],
  ): Promise<SubmissionReviewItem[]> {
    if (submissions.length === 0) return [];

    // IDs distintos para las consultas batch
    const assignmentIds = [...new Set(submissions.map((s) => s.assignment_id))];
    const studentIds = [...new Set(submissions.map((s) => s.student_id))];

    // Assignments → título + module_id
    const { data: assignmentRows, error: aError } = await this.client
      .from("module_assignments")
      .select("id, title, module_id")
      .in("id", assignmentIds);

    if (aError)
      throw new Error(
        `[SubmissionRepository.buildReviewItems] assignments: ${aError.message}`,
      );

    const moduleIds = [
      ...new Set((assignmentRows ?? []).map((a) => a.module_id)),
    ];

    // Modules → título + product_id
    const { data: moduleRows, error: mError } = await this.client
      .from("modules")
      .select("id, title, product_id")
      .in("id", moduleIds);

    if (mError)
      throw new Error(
        `[SubmissionRepository.buildReviewItems] modules: ${mError.message}`,
      );

    const productIds = [
      ...new Set((moduleRows ?? []).map((m) => m.product_id)),
    ];

    // Products (nombre) + product_courses (approval_min_score) en paralelo
    const [
      { data: productRows, error: pError },
      { data: courseRows, error: cError },
    ] = await Promise.all([
      this.client.from("products").select("id, name").in("id", productIds),
      this.client
        .from("product_courses")
        .select("product_id, approval_min_score")
        .in("product_id", productIds),
    ]);

    if (pError)
      throw new Error(
        `[SubmissionRepository.buildReviewItems] products: ${pError.message}`,
      );
    if (cError)
      throw new Error(
        `[SubmissionRepository.buildReviewItems] product_courses: ${cError.message}`,
      );

    // Profiles (email + username)
    const { data: profileRows, error: profError } = await this.client
      .from("profiles")
      .select("id, email, username")
      .in("id", studentIds);

    if (profError)
      throw new Error(
        `[SubmissionRepository.buildReviewItems] profiles: ${profError.message}`,
      );

    // ── Mapas de lookup O(1) ────────────────────────────────────
    const assignmentById = new Map(
      (assignmentRows ?? []).map((a) => [a.id, a]),
    );
    const moduleById = new Map((moduleRows ?? []).map((m) => [m.id, m]));
    const productById = new Map((productRows ?? []).map((p) => [p.id, p]));
    const courseById = new Map(
      (courseRows ?? []).map((c) => [c.product_id, c]),
    );
    const profileById = new Map((profileRows ?? []).map((p) => [p.id, p]));

    // ── Combinar ─────────────────────────────────────────────
    const items: SubmissionReviewItem[] = [];

    for (const s of submissions) {
      const assignment = assignmentById.get(s.assignment_id);
      if (!assignment) continue; // integridad rota, saltar defensivamente

      const module = moduleById.get(assignment.module_id);
      if (!module) continue;

      const product = productById.get(module.product_id);
      const course = courseById.get(module.product_id);
      const profile = profileById.get(s.student_id);

      items.push({
        submissionId: s.id,
        assignmentId: s.assignment_id,
        assignmentTitle: assignment.title,
        moduleId: module.id,
        moduleTitle: module.title,
        courseId: module.product_id,
        courseName: product?.name ?? "Curso desconocido",
        approvalMinScore: course?.approval_min_score ?? 60,
        studentId: s.student_id,
        studentEmail: profile?.email ?? "",
        studentUsername: profile?.username ?? "Alumna",
        attemptNumber: s.attempt_number,
        answers: s.answers,
        submittedAt: s.submitted_at,
        status: s.status as SubmissionStatus,
      });
    }

    return items;
  }

  // ── Mappers ────────────────────────────────────────────────

  private submissionRowToDomain(r: SubmissionRow): ModuleSubmission {
    return {
      id: r.id,
      assignmentId: r.assignment_id,
      studentId: r.student_id,
      enrollmentId: r.enrollment_id,
      attemptNumber: r.attempt_number,
      answers: r.answers,
      submittedAt: r.submitted_at,
      status: r.status as SubmissionStatus,
    };
  }

  private feedbackRowToDomain(r: FeedbackRow): ModuleSubmissionFeedback {
    return {
      id: r.id,
      submissionId: r.submission_id,
      reviewerId: r.reviewer_id,
      feedbackText: r.feedback_text,
      score: r.score,
      isApproved: r.is_approved,
      reviewedAt: r.reviewed_at,
    };
  }
}
