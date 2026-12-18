// ============================================================
// src/application/use-cases/get-product-view-access/GetProductViewAccessUseCase.ts
//
// ¿Puede esta persona abrir el aula de este producto?
//
//   allowed → sí.
//   expired → tuvo acceso y venció: se la lleva a renovar.
//   none    → nunca lo tuvo (o se lo cancelaron): la página no existe (404).
//
//   • Hebe (admin): puede abrir cualquier producto (para previsualizar).
//   • Profesor: solo los productos que enseña.
//   • Alumna: solo si tiene acceso vigente, directo o por un programa.
//
// RLS sigue protegiendo los CONTENIDOS (módulos, recursos, entregas): esta
// regla evita mostrar la página vacía a quien no tiene acceso.
// ============================================================

import type { IAccessRepository } from "@/core/repositories/IAccessRepository";
import type { IProfessorProductRepository } from "@/core/repositories/IProfessorProductRepository";
import { canManageProduct } from "@/core/auth/policies/product-scope.policy";
import type { GetProductViewAccessInput } from "./GetProductViewAccessUseCase.input.dto";

export type ProductViewAccess = "allowed" | "expired" | "none";

export class GetProductViewAccessUseCase {
  constructor(
    private readonly accessRepository: IAccessRepository,
    private readonly professorProductRepository: IProfessorProductRepository,
  ) {}

  async execute(input: GetProductViewAccessInput): Promise<ProductViewAccess> {
    if (input.role === "admin") return "allowed";

    if (input.role === "professor") {
      const assigned =
        await this.professorProductRepository.findProductIdsByProfessor(
          input.userId,
        );
      return canManageProduct("professor", input.productId, assigned)
        ? "allowed"
        : "none";
    }

    // Alumna (con o sin rol en los metadatos).
    const expiresAt = await this.accessRepository.findActiveAccessExpiry(
      input.userId,
      input.productId,
    );
    if (expiresAt) return "allowed";

    return (await this.accessRepository.hasExpiredAccess(
      input.userId,
      input.productId,
    ))
      ? "expired"
      : "none";
  }
}
