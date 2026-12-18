// ============================================================
// src/app/admin/alumnos/[studentId]/_actions/revoke-access.action.ts
// ============================================================
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { can } from "@/core/auth/can";
import { Permission } from "@/core/auth/permission";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { SupabaseEnrollmentRepository } from "@/infrastructure/repositories/supabase-enrollment.repository";
import { RevokeProductAccessUseCase } from "@/application/use-cases/revoke-product-access/RevokeProductAccessUseCase";
import type { RevokeProductAccessOutput } from "@/application/use-cases/revoke-product-access/RevokeProductAccessUseCase.output.dto";
import type { ClerkUserId, UUID } from "@/core/entities/shared";

export async function revokeAccessAction(params: {
  /** Solo para refrescar la pantalla de esa alumna. */
  studentId: ClerkUserId;
  enrollmentId: UUID;
  notes?: string;
}): Promise<
  | RevokeProductAccessOutput
  | { success: false; reason: "forbidden" | "unexpected_error" }
> {
  const { userId, sessionClaims } = await auth();
  if (!userId) return { success: false, reason: "forbidden" };

  // Una Server Action es un endpoint público: se verifica el permiso acá igual
  // que en el proxy. (La base también lo exige: guard de la RPC + RLS de admin.)
  // Un profesor NO puede cancelar accesos: ManageEnrollments es solo de admin.
  if (!can(sessionClaims?.metadata?.role, Permission.ManageEnrollments)) {
    return { success: false, reason: "forbidden" };
  }

  try {
    const client = await createSupabaseServerClient();
    const result = await new RevokeProductAccessUseCase(
      new SupabaseEnrollmentRepository(client),
    ).execute({
      enrollmentId: params.enrollmentId,
      notes: params.notes,
    });

    if (result.success) {
      revalidatePath(`/admin/alumnos/${params.studentId}`);
    }
    return result;
  } catch (error) {
    console.error("[revokeAccessAction]", error);
    return { success: false, reason: "unexpected_error" };
  }
}
