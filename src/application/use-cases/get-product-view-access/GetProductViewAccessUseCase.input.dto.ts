// src/application/use-cases/get-product-view-access/GetProductViewAccessUseCase.input.dto.ts

import type { ClerkUserId, UserRole, UUID } from "@/core/entities/shared";

export interface GetProductViewAccessInput {
  userId: ClerkUserId;
  /** Las alumnas normalmente NO tienen rol en los metadatos: undefined = alumna. */
  role: UserRole | null | undefined;
  productId: UUID;
}
