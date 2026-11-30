// src/application/use-cases/assign-product-to-student/AssignProductToStudentUseCase.output.dto.ts

import type { GrantProductAccessResult } from "@/core/entities/Enrollment";

/**
 * Resultado de negocio de asignar un producto a mano:
 *  - { success: true,  action: 'created' | 'renewed', enrollmentId, expiresAt }
 *  - { success: false, reason: 'already_active', expiresAt }
 *  - { success: false, reason: 'student_not_found' | 'product_not_found' | ... }
 *
 * Los textos para mostrar ("Asignado, vence X") son responsabilidad de la
 * presentación, no de este caso de uso.
 */
export type AssignProductToStudentOutput = GrantProductAccessResult;
