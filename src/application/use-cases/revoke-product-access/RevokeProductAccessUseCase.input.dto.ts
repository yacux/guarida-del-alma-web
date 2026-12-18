// src/application/use-cases/revoke-product-access/RevokeProductAccessUseCase.input.dto.ts

import type { UUID } from "@/core/entities/shared";

export interface RevokeProductAccessInput {
  /** Matrícula a cancelar. */
  enrollmentId: UUID;
  /** Motivo interno opcional (ej. "pago devuelto"). Se agrega a las notas. */
  notes?: string;
}
