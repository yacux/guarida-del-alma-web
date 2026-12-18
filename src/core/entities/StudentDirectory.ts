// ============================================================
// src/core/entities/StudentDirectory.ts
//
// Listado de alumnas para el admin, con filtro por matrícula y búsqueda.
// Funciones puras, sin I/O.
// ============================================================

import type { Profile } from "./Profile";

export type StudentEnrollmentFilter = "all" | "with" | "without";

export interface StudentDirectoryEntry {
  profile: Profile;
  /**
   * ¿Tiene al menos una matrícula (en cualquier estado)?
   * null = no se informa: el profesor no puede ver matrículas, y solo ve a
   * alumnas que cursan sus productos.
   */
  hasEnrollment: boolean | null;
}

/** Valor del parámetro de la URL (?matricula=con|sin|todos) → filtro. Lo desconocido = todas. */
export function parseEnrollmentFilter(
  raw: string | null | undefined,
): StudentEnrollmentFilter {
  if (raw === "con") return "with";
  if (raw === "sin") return "without";
  return "all";
}

/** Minúsculas y sin tildes: "María" coincide con "maria". */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

/** ¿El nombre o el email contienen el texto buscado? Búsqueda vacía = todas. */
export function matchesSearch(
  profile: Profile,
  query: string | null | undefined,
): boolean {
  const q = normalize((query ?? "").trim());
  if (!q) return true;
  return (
    normalize(profile.username ?? "").includes(q) ||
    normalize(profile.email ?? "").includes(q)
  );
}
