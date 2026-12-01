// ============================================================
// src/app/admin/correcciones/[submissionId]/page.tsx
// ============================================================

import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { SupabaseSubmissionRepository } from "@/infrastructure/repositories/supabase-submission.repository";
import { GetSubmissionReviewItemUseCase } from "@/application/use-cases/get-submission-review-item/GetSubmissionReviewItemUseCase";
import { GetSubmissionHistoryUseCase } from "@/application/use-cases/get-submission-history/GetSubmissionHistoryUseCase";
import { SubmissionHistoryChat } from "./_components/SubmissionHistoryChat";
import { ReviewForm } from "./_components/ReviewForm";

interface Props {
  params: Promise<{ submissionId: string }>;
}

const PENDING_STATUSES = ["pending_review", "recovery_pending"];

export default async function SubmissionReviewPage({ params }: Props) {
  const { submissionId } = await params;

  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const client = await createSupabaseServerClient();
  const submissionRepository = new SupabaseSubmissionRepository(client);

  // Una consulta puntual (antes se recorría toda la cola). Si la entrega no
  // existe, o es de un producto que este profesor no tiene asignado, RLS no la
  // devuelve y se muestra 404.
  const item = await new GetSubmissionReviewItemUseCase(
    submissionRepository,
  ).execute(submissionId);
  if (!item) notFound();

  // Historial completo: todos los intentos + su feedback,
  // usando assignmentId + studentId (no enrollment_id — funciona
  // igual sea matrícula directa o vía programa).
  const history = await new GetSubmissionHistoryUseCase(
    submissionRepository,
  ).execute(item.assignmentId, item.studentId);

  const isPending = PENDING_STATUSES.includes(item.status);
  const reviewedBy = history.find(
    (h) => h.submission.id === item.submissionId,
  )?.reviewerName;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <p className="text-xs text-white/40">
          {item.courseName} — {item.moduleTitle}
        </p>
        <h1 className="text-xl font-semibold text-white">
          {item.assignmentTitle}
        </h1>
        <p className="mt-1 text-sm text-white/50">
          {item.studentUsername} ({item.studentEmail})
        </p>
      </div>

      <SubmissionHistoryChat history={history} />

      {isPending ? (
        <ReviewForm
          submissionId={item.submissionId}
          approvalMinScore={item.approvalMinScore}
        />
      ) : (
        <div className="rounded-xl border border-white/10 bg-guarida-dark-violet p-5">
          <p className="text-sm text-white/70">
            Esta entrega ya fue corregida
            {reviewedBy ? ` por ${reviewedBy}` : ""}. No hace falta hacer nada
            más.
          </p>
          <Link
            href="/admin/correcciones"
            className="mt-3 inline-block text-sm text-guarida-sky hover:underline"
          >
            Volver a las correcciones
          </Link>
        </div>
      )}
    </div>
  );
}
