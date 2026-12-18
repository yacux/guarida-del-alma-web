// src/infrastructure/repositories/supabase-access.repository.ts

import type { SupabaseClient } from "@supabase/supabase-js";
import type { IAccessRepository } from "@/core/repositories/IAccessRepository";
import type { ClerkUserId, ISODateString, UUID } from "@/core/entities/shared";

export class SupabaseAccessRepository implements IAccessRepository {
  constructor(private readonly client: SupabaseClient) {}

  async findActiveAccessExpiry(
    studentId: ClerkUserId,
    productId: UUID,
  ): Promise<ISODateString | null> {
    const { data, error } = await this.client.rpc("fn_get_active_access_expiry", {
      p_student_id: studentId,
      p_product_id: productId,
    });

    if (error) {
      throw new Error(`[AccessRepository.findActiveAccessExpiry] ${error.message}`);
    }
    return (data as ISODateString | null) ?? null;
  }

  async hasExpiredAccess(studentId: ClerkUserId, productId: UUID): Promise<boolean> {
    const now = new Date().toISOString();

    // Matrícula directa (o de programa) cuyo vencimiento ya pasó. Se excluyen
    // las canceladas y las pendientes: no son "vencimientos".
    const enrollments = await this.client
      .from("enrollments")
      .select("product_id")
      .eq("student_id", studentId)
      .eq("product_id", productId)
      .in("status", ["active", "expired"])
      .lte("expires_at", now)
      .limit(1);

    if (enrollments.error) {
      throw new Error(`[AccessRepository.hasExpiredAccess] matrículas: ${enrollments.error.message}`);
    }
    if ((enrollments.data ?? []).length > 0) return true;

    // Curso o taller que llegaba por un programa ya vencido.
    const entitlements = await this.client
      .from("user_entitlements")
      .select("product_id")
      .eq("student_id", studentId)
      .eq("product_id", productId)
      .lte("expires_at", now)
      .limit(1);

    if (entitlements.error) {
      throw new Error(`[AccessRepository.hasExpiredAccess] accesos: ${entitlements.error.message}`);
    }
    return (entitlements.data ?? []).length > 0;
  }
}
