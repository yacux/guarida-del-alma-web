// ============================================================
// src/application/use-cases/assign-product-to-student/AssignProductToStudentUseCase.ts
//
// Hebe asigna un producto a una alumna ya registrada (el pago ocurrió
// fuera de la app: efectivo, transferencia, WhatsApp...).
//
// La regla (ya lo tiene / renovar / alta nueva) NO vive acá: vive en SQL
// (fn_grant_product_access), igual que para el flujo de pago. Este caso de
// uso solo prepara los datos y traduce a la fuente 'admin_direct'.
//
// Autorización: la ruta la protege el proxy, la Server Action verifica el
// permiso, y la RPC tiene su propio guard + RLS de administración.
// ============================================================

import type { IEnrollmentRepository } from "@/core/repositories/IEnrollmentRepository";
import type { AssignProductToStudentInput } from "./AssignProductToStudentUseCase.input.dto";
import type { AssignProductToStudentOutput } from "./AssignProductToStudentUseCase.output.dto";

export class AssignProductToStudentUseCase {
  constructor(private readonly enrollmentRepository: IEnrollmentRepository) {}

  async execute(
    input: AssignProductToStudentInput,
  ): Promise<AssignProductToStudentOutput> {
    const notes = input.notes?.trim();

    return this.enrollmentRepository.grantProductAccess({
      studentId: input.studentId,
      productId: input.productId,
      source: "admin_direct",
      orderId: null, // no hay orden: el pago fue fuera de la app
      enrolledBy: input.enrolledBy,
      notes: notes ? notes : null,
    });
  }
}
