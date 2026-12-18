// src/core/repositories/IStudentDirectoryRepository.ts

import type { ClerkUserId } from "../entities/shared";

export interface IStudentDirectoryRepository {
  /**
   * Ids de las alumnas que tienen al menos una matrícula (cualquier estado:
   * vigente, vencida, cancelada o pendiente).
   *
   * Solo administración puede leer matrículas (RLS): para cualquier otro rol
   * devuelve vacío, y por eso solo se usa en el listado de Hebe.
   */
  findStudentIdsWithEnrollment(): Promise<ClerkUserId[]>;
}
