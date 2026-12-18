// src/core/repositories/IAccessRepository.ts

import type { ClerkUserId, ISODateString, UUID } from "../entities/shared";

export interface IAccessRepository {
  /**
   * Vencimiento del acceso VIGENTE de una alumna a un producto (matrícula
   * directa activa o acceso vía programa), o null si no tiene.
   * Es el mismo criterio de "ya lo tiene" que usa la asignación manual y el
   * flujo de pago (RPC fn_get_active_access_expiry).
   */
  findActiveAccessExpiry(
    studentId: ClerkUserId,
    productId: UUID,
  ): Promise<ISODateString | null>;
}
