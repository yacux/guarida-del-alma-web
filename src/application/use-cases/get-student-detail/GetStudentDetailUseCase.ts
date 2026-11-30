// ============================================================
// src/application/use-cases/get-student-detail/GetStudentDetailUseCase.ts
//
// Detalle de una alumna para la administración:
//   • su perfil,
//   • TODAS sus matrículas (también vencidas), con el nombre del producto
//     en vez del UUID y el estado calculado por fecha,
//   • los productos que Hebe puede asignarle.
// ============================================================
import type { IProfileRepository } from "@/core/repositories/IProfileRepository";
import type { IEnrollmentRepository } from "@/core/repositories/IEnrollmentRepository";
import type { IProductRepository } from "@/core/repositories/IProductRepository";
import type { Profile } from "@/core/entities/Profile";
import type {
  Enrollment,
  EnrollmentDisplayState,
} from "@/core/entities/Enrollment";
import { getEnrollmentDisplayState } from "@/core/entities/Enrollment";
import type { ClerkUserId, ProductType, UUID } from "@/core/entities/shared";

export interface StudentEnrollmentItem {
  enrollment: Enrollment;
  productName: string;
  productType: ProductType | null;
  /** Calculado por expires_at, no por status. */
  displayState: EnrollmentDisplayState;
}

export interface AssignableProduct {
  id: UUID;
  name: string;
  productType: ProductType;
}

export interface GetStudentDetailOutput {
  profile: Profile;
  enrollments: StudentEnrollmentItem[];
  assignableProducts: AssignableProduct[];
}

// Vigentes primero; dentro de cada grupo, la que vence más tarde primero.
const STATE_ORDER: Record<EnrollmentDisplayState, number> = {
  active: 0,
  pending: 1,
  expired: 2,
  cancelled: 3,
};

export class GetStudentDetailUseCase {
  constructor(
    private readonly profileRepository: IProfileRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly productRepository: IProductRepository,
  ) {}

  async execute(
    studentId: ClerkUserId,
  ): Promise<GetStudentDetailOutput | null> {
    const profile = await this.profileRepository.findById(studentId);
    if (!profile) return null;

    const [enrollments, activeProducts] = await Promise.all([
      this.enrollmentRepository.findAllByStudentId(studentId),
      this.productRepository.findAllActive(),
    ]);

    // Los productos de matrículas viejas pueden estar desactivados hoy:
    // se piden aparte para poder mostrar su nombre igual.
    const productIds = [...new Set(enrollments.map((e) => e.productId))];
    const enrolledProducts = await this.productRepository.findByIds(productIds);
    const productById = new Map(enrolledProducts.map((p) => [p.id, p]));

    const items: StudentEnrollmentItem[] = enrollments.map((enrollment) => {
      const product = productById.get(enrollment.productId);
      return {
        enrollment,
        productName: product?.name ?? "Producto no encontrado",
        productType: product?.productType ?? null,
        displayState: getEnrollmentDisplayState(enrollment),
      };
    });

    items.sort((a, b) => {
      const byState = STATE_ORDER[a.displayState] - STATE_ORDER[b.displayState];
      if (byState !== 0) return byState;
      return (
        new Date(b.enrollment.expiresAt).getTime() -
        new Date(a.enrollment.expiresAt).getTime()
      );
    });

    return {
      profile,
      enrollments: items,
      assignableProducts: activeProducts.map((p) => ({
        id: p.id,
        name: p.name,
        productType: p.productType,
      })),
    };
  }
}
