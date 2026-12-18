// ============================================================
// src/application/use-cases/revoke-product-access/RevokeProductAccessUseCase.ts
//
// Hebe cancela el acceso de una alumna a un producto (por ejemplo, ante un
// pago devuelto o una asignación equivocada).
//
// La regla vive en SQL (fn_revoke_product_access). Este caso de uso solo
// prepara el dato. No borra progreso ni entregas: se puede volver a asignar.
//
// Autorización: el proxy protege la ruta, la Server Action verifica el permiso
// y la RPC tiene su propio guard + RLS de administración.
// ============================================================

import type { IEnrollmentRepository } from "@/core/repositories/IEnrollmentRepository";
import type { RevokeProductAccessInput } from "./RevokeProductAccessUseCase.input.dto";
import type { RevokeProductAccessOutput } from "./RevokeProductAccessUseCase.output.dto";

export class RevokeProductAccessUseCase {
  constructor(private readonly enrollmentRepository: IEnrollmentRepository) {}

  async execute(
    input: RevokeProductAccessInput,
  ): Promise<RevokeProductAccessOutput> {
    const notes = input.notes?.trim();

    return this.enrollmentRepository.revokeProductAccess({
      enrollmentId: input.enrollmentId,
      notes: notes ? notes : null,
    });
  }
}
