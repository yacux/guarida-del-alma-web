// src/core/repositories/IProductRepository.ts

import type { Product, ProductVariant } from "@/core/entities/Product";
import type { UUID } from "@/core/entities/shared";

export interface IProductRepository {
  /**
   * Recupera múltiples productos por sus IDs.
   * Usado por: GetStudentDashboardUseCase, GetProgramContentsUseCase
   */
  findByIds(productIds: UUID[]): Promise<Product[]>;

  /**
   * Busca un producto por su slug.
   * Usado por: GetProductDetailUseCase, GetProgramContentsUseCase
   */
  findBySlug(slug: string): Promise<Product | null>;

  /**
   * Recupera todos los productos activos.
   * Usado por: GetActiveProductsUseCase  (ejecutado por el admin, no por un alumno)
   */
  findAllActive(): Promise<Product[]>;

  /**
   * Recupera todos los productos activos con sus detalles específicos.
   * Usado por: TransformationPrograms (ejecutado por el visitante público)
   */
  findAllActiveWithDetails(): Promise<ProductVariant[]>;
}
