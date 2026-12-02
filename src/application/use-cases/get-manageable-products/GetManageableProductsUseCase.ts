// ============================================================
// src/application/use-cases/get-manageable-products/GetManageableProductsUseCase.ts
//
// Productos que esta persona puede gestionar desde el admin:
//   • Hebe (admin): todos los productos activos.
//   • Profesor: solo los asignados (aunque estén inactivos: RLS se los deja ver).
//   • Otros roles: ninguno.
// ============================================================

import type { IProductRepository } from "@/core/repositories/IProductRepository";
import type { IProfessorProductRepository } from "@/core/repositories/IProfessorProductRepository";
import type { Product } from "@/core/entities/Product";
import type { ClerkUserId, UserRole, UUID } from "@/core/entities/shared";

export interface GetManageableProductsInput {
  role: UserRole | null | undefined;
  userId: ClerkUserId;
}

export interface GetManageableProductsOutput {
  products: Product[];
  /**
   * Ids asignados al profesor. Vacío para admin: no aplica, gestiona todos
   * (ver canManageProduct).
   */
  assignedProductIds: UUID[];
}

export class GetManageableProductsUseCase {
  constructor(
    private readonly productRepository: IProductRepository,
    private readonly professorProductRepository: IProfessorProductRepository,
  ) {}

  async execute(
    input: GetManageableProductsInput,
  ): Promise<GetManageableProductsOutput> {
    if (input.role === "admin") {
      return {
        products: await this.productRepository.findAllActive(),
        assignedProductIds: [],
      };
    }

    if (input.role === "professor") {
      const ids =
        await this.professorProductRepository.findProductIdsByProfessor(
          input.userId,
        );
      const products =
        ids.length > 0 ? await this.productRepository.findByIds(ids) : [];
      products.sort((a, b) => a.name.localeCompare(b.name, "es"));
      return { products, assignedProductIds: ids };
    }

    return { products: [], assignedProductIds: [] };
  }
}
