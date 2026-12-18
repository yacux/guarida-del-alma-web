import type { SupabaseClient } from "@supabase/supabase-js";
import type { Product, ProductVariant } from "@/core/entities/Product";
import type { UUID } from "@/core/entities/shared";
import type { IProductRepository } from "@/core/repositories/IProductRepository";

export class SupabaseProductRepository implements IProductRepository {
  private readonly supabase: SupabaseClient;

  constructor(supabaseClient: SupabaseClient) {
    this.supabase = supabaseClient;
  }

  async findById(id: UUID): Promise<Product | null> {
    const { data, error } = await this.supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Error buscando el producto por id en Supabase: ${error.message}`,
      );
    }

    return data ? this.rowToDomain(data) : null;
  }

  // Productos activos con sus relaciones específicas.
  async findAllActiveWithDetails(): Promise<ProductVariant[]> {
    const { data, error } = await this.supabase
      .from("products")
      .select(
        `
        *,
        product_courses (*),
        product_workshops (*),
        product_programs (*)
      `,
      )
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      throw new Error(
        `[ProductRepository.findAllActiveWithDetails] ${error.message}`,
      );
    }

    return (data ?? []).map((fila) => this.rowToDomainWithDetails(fila));
  }

  // Productos activos sin cargar detalles.
  async findAllActive(): Promise<Product[]> {
    const { data, error } = await this.supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      throw new Error(`[ProductRepository.findAllActive] ${error.message}`);
    }

    return (data ?? []).map((fila) => this.rowToDomain(fila));
  }

  async findByIds(ids: UUID[]): Promise<Product[]> {
    if (ids.length === 0) {
      return [];
    }

    const { data, error } = await this.supabase
      .from("products")
      .select("*")
      .in("id", ids);

    if (error) {
      throw new Error(
        `Error cargando productos desde Supabase: ${error.message}`,
      );
    }

    return (data ?? []).map((fila) => this.rowToDomain(fila));
  }

  async findBySlug(slug: string): Promise<Product | null> {
    const { data, error } = await this.supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Error buscando el producto por slug en Supabase: ${error.message}`,
      );
    }

    return data ? this.rowToDomain(data) : null;
  }

  // Traducción de la tabla products.
  private rowToDomain(fila: any): Product {
    return {
      id: fila.id,
      name: fila.name,
      slug: fila.slug,
      description: fila.description,
      shortDescription: fila.short_description,

      priceUsd: fila.price_usd,
      priceArs: fila.price_ars,

      productType: fila.product_type,
      coverImageUrl: fila.cover_image_url,

      welcomeVideoUrl: fila.welcome_video_url,
      whatsappCommunityUrl: fila.whatsapp_community_url,

      isActive: fila.is_active,
      createdAt: fila.created_at,
      updatedAt: fila.updated_at,
    };
  }

  // Traducción del producto junto con sus detalles.
  private rowToDomainWithDetails(fila: any): ProductVariant {
    const product = this.rowToDomain(fila);

    switch (product.productType) {
      case "course": {
        const details = this.getRequiredRelation(
          fila.product_courses,
          "product_courses",
          product.slug,
        );

        return {
          ...product,
          productType: "course",
          courseDetails: {
            grantsCertificate: details.grants_certificate,
            accessDurationMonths: details.access_duration_months,
            approvalMinScore: details.approval_min_score,
            offersProfessionalCertificate:
              details.offers_professional_certificate,
          },
        };
      }

      case "workshop": {
        const details = this.getRequiredRelation(
          fila.product_workshops,
          "product_workshops",
          product.slug,
        );

        return {
          ...product,
          productType: "workshop",
          workshopDetails: {
            globalPdfUrl: null,
            accessDurationMonths: details.access_duration_months,
          },
        };
      }

      case "program": {
        const details = this.getRequiredRelation(
          fila.product_programs,
          "product_programs",
          product.slug,
        );

        return {
          ...product,
          productType: "program",
          programDetails: {
            individualSessionsCount: details.individual_sessions_count,
            grantsCertificate: details.grants_certificate,
            approvalMinScore: details.approval_min_score,
            accessDurationMonths: details.access_duration_months,

            // Compatibilidad temporal con la entidad actual.
            includedProductIds: [],
          },
        };
      }

      default:
        throw new Error(
          `[ProductRepository] Tipo de producto desconocido: ${product.productType}`,
        );
    }
  }

  // Valida que exista el registro relacionado.
  private getRequiredRelation<T>(
    relation: T | T[] | null | undefined,
    relationName: string,
    productSlug: string,
  ): T {
    const details = Array.isArray(relation) ? relation[0] : relation;

    if (!details) {
      throw new Error(
        `[ProductRepository] El producto "${productSlug}" no tiene detalles en "${relationName}".`,
      );
    }

    return details;
  }
}
