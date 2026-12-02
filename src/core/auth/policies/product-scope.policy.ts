// ============================================================
// src/core/auth/policies/product-scope.policy.ts
//
// ABAC: ¿puede esta persona gestionar este producto?
//   • admin     → todos.
//   • professor → solo los que tiene asignados.
//   • el resto  → ninguno.
//
// RLS sigue siendo la autoridad final sobre los datos. Esta función evita
// pantallas vacías o formularios que luego la base rechazaría, y permite dar
// un 404 claro cuando un profesor prueba con la URL de un producto ajeno.
// Función pura: sin I/O.
// ============================================================

import type { UserRole, UUID } from "@/core/entities/shared";

export function canManageProduct(
  role: UserRole | null | undefined,
  productId: UUID,
  assignedProductIds: readonly UUID[],
): boolean {
  if (role === "admin") return true;
  if (role === "professor") return assignedProductIds.includes(productId);
  return false;
}
