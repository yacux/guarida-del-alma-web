// ============================================================
// src/shared/auth/aulaVirtualHref.ts
//
// A dónde lleva el botón "Aula virtual" del header: Hebe y los profesores van a
// su panel (/admin); las alumnas, a su aula. Función pura: sirve igual en un
// componente de servidor que en uno de cliente.
// ============================================================

import type { UserRole } from "@/core/entities/shared";

export function isStaffRole(
  role: UserRole | string | null | undefined,
): boolean {
  return role === "admin" || role === "professor";
}

export function getAulaVirtualHref(
  role: UserRole | string | null | undefined,
): string {
  return isStaffRole(role) ? "/admin" : "/aula-virtual";
}
