// src/infrastructure/repositories/supabase-professor-product.repository.ts

import type { SupabaseClient } from "@supabase/supabase-js";
import type { IProfessorProductRepository } from "@/core/repositories/IProfessorProductRepository";
import type { ClerkUserId, UUID } from "@/core/entities/shared";

export class SupabaseProfessorProductRepository implements IProfessorProductRepository {
  constructor(private readonly client: SupabaseClient) {}

  async findProductIdsByProfessor(professorId: ClerkUserId): Promise<UUID[]> {
    const { data, error } = await this.client
      .from("professor_products")
      .select("product_id")
      .eq("professor_id", professorId);

    if (error) {
      throw new Error(
        `[ProfessorProductRepository.findProductIdsByProfessor] ${error.message}`,
      );
    }

    return (data ?? []).map((row: { product_id: string }) => row.product_id);
  }
}
