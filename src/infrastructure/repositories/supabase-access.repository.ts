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
}
