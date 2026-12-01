// ============================================================
// src/app/admin/correcciones/_actions/review-submission.action.ts
// ============================================================

"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { can } from "@/core/auth/can";
import { Permission } from "@/core/auth/permission";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { SupabaseSubmissionRepository } from "@/infrastructure/repositories/supabase-submission.repository";
import { ReviewSubmissionUseCase } from "@/application/use-cases/review-submission/ReviewSubmissionUseCase";
import type { ReviewSubmissionOutput } from "@/application/use-cases/review-submission/ReviewSubmissionUseCase.output.dto";
import type { UUID } from "@/core/entities/shared";

interface Params {
  submissionId: UUID;
  feedbackText: string;
  score: number;
  // approvalMinScore ya NO se recibe: lo decide el servidor a partir del curso.
}

export async function reviewSubmissionAction(
  params: Params,
): Promise<
  ReviewSubmissionOutput | { success: false; reason: "unexpected_error" }
> {
  const { userId, sessionClaims } = await auth();
  if (!userId) return { success: false, reason: "forbidden" };

  // Una Server Action es un endpoint público: el proxy protege las PÁGINAS de
  // /admin, pero el permiso se verifica acá igual. El alcance por producto lo
  // decide RLS: un profesor solo puede corregir entregas de sus productos.
  if (!can(sessionClaims?.metadata?.role, Permission.ReviewAssignments)) {
    return { success: false, reason: "forbidden" };
  }

  try {
    const client = await createSupabaseServerClient();

    const result = await new ReviewSubmissionUseCase(
      new SupabaseSubmissionRepository(client),
    ).execute({
      submissionId: params.submissionId,
      reviewerId: userId,
      feedbackText: params.feedbackText.trim() || null,
      score: params.score,
    });

    if (result.success) {
      revalidatePath("/admin/correcciones");
      revalidatePath("/admin");
    }

    return result;
  } catch (error) {
    console.error("[reviewSubmissionAction]", error);
    return { success: false, reason: "unexpected_error" };
  }
}
