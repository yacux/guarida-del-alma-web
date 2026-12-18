// ============================================================
// src/core/entities/Enrollment.ts
// v5: + RevokeProductAccess (cancelar acceso)
// v4: + GrantProductAccess (otorgar/renovar acceso), estado de visualización
//     calculado por fecha. AdminDirectEnrollmentInput ya no recibe fechas
//     ni sesiones: las calcula la base (Hebe no calcula fechas).
//
// Registro de qué producto compró (o fue habilitado a) cada alumna.
// Al crearse (por cualquier vía), el trigger fn_expand_entitlements
// genera automáticamente los UserEntitlements de acceso.
// ============================================================

import type {
  UUID,
  ClerkUserId,
  ISODateString,
  EnrollmentStatus,
  EnrollmentSource,
} from "./shared";

export interface Enrollment {
  id: UUID;
  studentId: ClerkUserId;
  productId: UUID;

  /**
   * FK a la orden de compra que originó la matrícula.
   * NULL cuando source = 'admin_direct': Hebe habilitó sin flujo de pago
   * (pago por WhatsApp, sin comprobante, cortesía, etc.).
   */
  orderId: UUID | null;

  /**
   * Cómo nació esta matrícula:
   * - 'payment_flow': trigger automático al confirmar un pago.
   * - 'admin_direct': Hebe la creó manualmente desde el admin.
   */
  source: EnrollmentSource;

  /**
   * Clerk ID de Hebe cuando source = 'admin_direct'.
   * NULL en el flujo de pago normal.
   */
  enrolledBy: ClerkUserId | null;

  status: EnrollmentStatus;

  startedAt: ISODateString;

  /**
   * Sellado al momento de la compra/habilitación.
   * Para programas: duración del programa (prevalece sobre productos incluidos).
   * Calculado en la base: startedAt + duración del producto.
   */
  expiresAt: ISODateString;

  /** 0 para cursos y talleres. 6 o 12 para programas. */
  sessionsTotal: number;
  /** Gestionado automáticamente por triggers SQL al reservar/cancelar. */
  sessionsUsed: number;

  notes: string | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

// Helpers de dominio
export const isEnrollmentActive = (e: Enrollment): boolean =>
  e.status === "active" && new Date(e.expiresAt) > new Date();

export const getRemainingSessionsCount = (e: Enrollment): number =>
  Math.max(0, e.sessionsTotal - e.sessionsUsed);

export const hasAvailableSessions = (e: Enrollment): boolean =>
  isEnrollmentActive(e) && e.sessionsUsed < e.sessionsTotal;

/**
 * Estado para MOSTRAR una matrícula.
 * "Vencida" se decide por expires_at, no por status: fn_expire_enrollments
 * depende de pg_cron y una matrícula puede seguir 'active' con la fecha pasada.
 */
export type EnrollmentDisplayState =
  | "active"
  | "expired"
  | "cancelled"
  | "pending";

export const getEnrollmentDisplayState = (
  e: Enrollment,
): EnrollmentDisplayState => {
  if (e.status === "cancelled") return "cancelled";
  if (e.status === "pending") return "pending";
  return new Date(e.expiresAt) > new Date() ? "active" : "expired";
};

/**
 * Input para que Hebe habilite un producto directamente (admin_direct).
 * No lleva fechas ni sesiones: las calcula fn_grant_product_access.
 */
export type AdminDirectEnrollmentInput = {
  studentId: ClerkUserId;
  productId: UUID;
  enrolledBy: ClerkUserId;
  notes?: string;
};

/** Input creado por el trigger de pago (payment_flow) */
export type PaymentFlowEnrollmentInput = {
  studentId: ClerkUserId;
  productId: UUID;
  orderId: UUID;
  expiresAt: ISODateString;
  sessionsTotal: number;
};

// ——————————————————————————————————————————————
// OTORGAR / RENOVAR ACCESO (RPC fn_grant_product_access)
// ——————————————————————————————————————————————

export type GrantProductAccessInput = {
  studentId: ClerkUserId;
  productId: UUID;
  source: EnrollmentSource;
  /** Obligatorio si source = 'payment_flow'. */
  orderId?: UUID | null;
  /** Obligatorio si source = 'admin_direct'. */
  enrolledBy?: ClerkUserId | null;
  notes?: string | null;
};

export type GrantProductAccessFailureReason =
  | "already_active"
  | "student_not_found"
  | "product_not_found"
  | "enrolled_by_required"
  | "order_required";

/**
 * - created: no había matrícula; se creó una nueva.
 * - renewed: había una vencida/cancelada; se renovó en el lugar (se conserva
 *   el progreso, las entregas y el historial de reservas).
 * - already_active: ya tenía acceso vigente (directo o vía programa); no se hizo nada.
 */
export type GrantProductAccessResult =
  | {
      success: true;
      action: "created" | "renewed";
      enrollmentId: UUID;
      expiresAt: ISODateString;
    }
  | { success: false; reason: "already_active"; expiresAt: ISODateString }
  | {
      success: false;
      reason: Exclude<GrantProductAccessFailureReason, "already_active">;
    };

// ——————————————————————————————————————————————
// CANCELAR ACCESO (RPC fn_revoke_product_access)
// ——————————————————————————————————————————————

export type RevokeProductAccessInput = {
  enrollmentId: UUID;
  /** Motivo opcional: se agrega a las notas de la matrícula (no las reemplaza). */
  notes?: string | null;
};

/**
 * Cancela la matrícula y desactiva los accesos que generó (para un programa,
 * también los de los cursos y talleres incluidos). Se conservan el progreso,
 * las entregas y el historial: se puede volver a asignar.
 */
export type RevokeProductAccessResult =
  | { success: true; enrollmentId: UUID }
  | { success: false; reason: "enrollment_not_found" };
