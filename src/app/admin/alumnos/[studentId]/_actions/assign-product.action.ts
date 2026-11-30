// ============================================================
// src/app/admin/alumnos/[studentId]/_actions/assign-product.action.ts
// ============================================================
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { can } from "@/core/auth/can";
import { Permission } from "@/core/auth/permission";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { SupabaseEnrollmentRepository } from "@/infrastructure/repositories/supabase-enrollment.repository";
import { AssignProductToStudentUseCase } from "@/application/use-cases/assign-product-to-student/AssignProductToStudentUseCase";
import type { AssignProductToStudentOutput } from "@/application/use-cases/assign-product-to-student/AssignProductToStudentUseCase.output.dto";
import type { ClerkUserId, UUID } from "@/core/entities/shared";

export async function assignProductAction(params: {
  studentId: ClerkUserId;
  productId: UUID;
  notes?: string;
}): Promise<
  | AssignProductToStudentOutput
  | { success: false; reason: "forbidden" | "unexpected_error" }
> {
  const { userId, sessionClaims } = await auth();
  if (!userId) return { success: false, reason: "forbidden" };

  // Una Server Action es un endpoint público: el proxy protege las PÁGINAS de
  // /admin, pero acá se verifica el permiso igual. (La base también lo exige:
  // guard de fn_grant_product_access + RLS de administración.)
  if (!can(sessionClaims?.metadata?.role, Permission.ManageEnrollments)) {
    return { success: false, reason: "forbidden" };
  }

  try {
    const client = await createSupabaseServerClient();
    const result = await new AssignProductToStudentUseCase(
      new SupabaseEnrollmentRepository(client),
    ).execute({
      studentId: params.studentId,
      productId: params.productId,
      notes: params.notes,
      enrolledBy: userId,
    });

    if (result.success) {
      revalidatePath(`/admin/alumnos/${params.studentId}`);
    }
    return result;
  } catch (error) {
    console.error("[assignProductAction]", error);
    return { success: false, reason: "unexpected_error" };
  }
}
