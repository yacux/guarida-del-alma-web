// src/application/use-cases/revoke-product-access/RevokeProductAccessUseCase.output.dto.ts

import type { RevokeProductAccessResult } from "@/core/entities/Enrollment";

/**
 *  - { success: true, enrollmentId }
 *  - { success: false, reason: 'enrollment_not_found' }
 *
 * Los textos para mostrar son responsabilidad de la presentación.
 */
export type RevokeProductAccessOutput = RevokeProductAccessResult;
