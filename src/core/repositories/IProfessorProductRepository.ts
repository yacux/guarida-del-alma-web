// src/core/repositories/IProfessorProductRepository.ts

import type { ClerkUserId, UUID } from "../entities/shared";

export interface IProfessorProductRepository {
  /**
   * Ids de los productos asignados a un profesor (tabla professor_products).
   * RLS: un profesor solo puede leer sus propias asignaciones; Hebe lee todas.
   */
  findProductIdsByProfessor(professorId: ClerkUserId): Promise<UUID[]>;
}
