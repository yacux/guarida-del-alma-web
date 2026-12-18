// src/core/repositories/IEnrollmentRepository.ts
//
// Contrato para acceder a las matrículas (Enrollments) de una alumna.
//
//
// Los Casos de Uso dependen de esta interfaz para mantenerse
// completamente desacoplados de la infraestructura.
// ============================================================

import type {
  Enrollment,
  GrantProductAccessInput,
  GrantProductAccessResult,
  RevokeProductAccessInput,
  RevokeProductAccessResult,
} from "../entities/Enrollment";
import type { ClerkUserId, UUID } from "../entities/shared";

export interface IEnrollmentRepository {
  /**
   * Recupera todas las matrículas activas de una alumna.
   *
   * Una matrícula representa un producto comprado
   * (curso, taller o programa).
   *
   * Este método es utilizado principalmente por el
   * GetStudentDashboardUseCase.
   *
   * Flujo:
   *
   * 1. La alumna inicia sesión.
   * 2. El Dashboard necesita saber qué compró.
   * 3. Este método devuelve todas sus matrículas activas.
   * 4. Luego el Caso de Uso utiliza los productId obtenidos
   *    para pedir los productos al ProductRepository y
   *    construir las cards del Dashboard.
   * el CU es getStudentDashboardUseCase
   */
  findActiveByStudentId(studentId: ClerkUserId): Promise<Enrollment[]>;

  /**
   * Recupera TODAS las matrículas de una alumna, sin filtrar por estado
   * (activas, vencidas, canceladas y pendientes).
   *
   * Es para la vista de administración: Hebe necesita ver también las
   * vencidas para saber si corresponde renovar. Quién decide si una está
   * vencida es expires_at, no status (ver getEnrollmentDisplayState).
   *
   * Usado por: GetStudentDetailUseCase.
   */
  findAllByStudentId(studentId: ClerkUserId): Promise<Enrollment[]>;

  /**
   * Recupera la matrícula activa correspondiente
   * a un producto específico.
   *
   * Este método NO sirve para construir listados.
   *
   * Su objetivo es validar que la alumna realmente
   * tenga acceso antes de ingresar al contenido de
   * una formación.
   *
   * Es utilizado principalmente por el
   * GetProductDetailsUseCase.
   *
   * Flujo:
   *
   * 1. La alumna hace click en una card del Dashboard.
   *
   * 2. Next navega hacia:
   *
   *      /aula-virtual/desata-tu-voz
   *
   * 3. El Caso de Uso obtiene el producto mediante
   *    su slug.
   *
   * 4. Luego utiliza este método para comprobar que
   *    existe una matrícula activa que relacione:
   *
   *      Alumna + Producto
   *
   * 5. Si no existe esa matrícula, el Caso de Uso
   *    lanza un error y no permite acceder al contenido.
   *
   * ⚠ Solo ve matrículas DIRECTAS: para un curso incluido en un programa
   *   devuelve null (el acceso viene por user_entitlements, no por una
   *   matrícula del curso).
   */
  findActiveByStudentAndProduct(
    studentId: ClerkUserId,
    productId: UUID,
  ): Promise<Enrollment | null>;

  /**
   * Otorga o renueva el acceso de una alumna a un producto.
   *
   * Delega en la RPC fn_grant_product_access, que es la ÚNICA fuente de la
   * regla (la usan igual la asignación manual y el flujo de pago):
   *   - ya tiene acceso vigente (directo o vía programa) → no hace nada.
   *   - matrícula vencida o cancelada → se renueva en el lugar.
   *   - sin matrícula → alta nueva.
   *
   * Devuelve el resultado de negocio; lanza un Error solo ante fallas
   * técnicas (red, permisos, producto sin duración configurada).
   *
   * Usado por: AssignProductToStudentUseCase.
   */
  grantProductAccess(
    input: GrantProductAccessInput,
  ): Promise<GrantProductAccessResult>;

  /**
   * Cancela el acceso de una alumna a un producto.
   *
   * Delega en la RPC fn_revoke_product_access: la matrícula pasa a 'cancelled'
   * y se desactivan sus accesos (para un programa, los de todos los productos
   * incluidos). NO borra nada: el progreso, las entregas y el historial se
   * conservan, y se puede volver a asignar con grantProductAccess.
   *
   * Devuelve el resultado de negocio; lanza un Error solo ante fallas técnicas
   * (red, permisos).
   *
   * Usado por: RevokeProductAccessUseCase.
   */
  revokeProductAccess(
    input: RevokeProductAccessInput,
  ): Promise<RevokeProductAccessResult>;
}
