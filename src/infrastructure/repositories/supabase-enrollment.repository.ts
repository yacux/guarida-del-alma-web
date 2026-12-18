// =========================================================================
// src/infrastructure/repositories/supabase-enrollment.repository.ts
// =========================================================================

import { SupabaseClient } from "@supabase/supabase-js";
import { Enrollment } from "@/core/entities/Enrollment";
import type {
  GrantProductAccessFailureReason,
  GrantProductAccessInput,
  GrantProductAccessResult,
  RevokeProductAccessInput,
  RevokeProductAccessResult,
} from "@/core/entities/Enrollment";
import type { ClerkUserId, UUID } from "@/core/entities/shared";
import { IEnrollmentRepository } from "@/core/repositories/IEnrollmentRepository";

// Shape del JSONB que devuelve la RPC fn_grant_product_access.
interface GrantRpcResult {
  success: boolean;
  action?: "created" | "renewed";
  enrollment_id?: string;
  expires_at?: string;
  reason?: string;
}

const FAILURE_REASONS: GrantProductAccessFailureReason[] = [
  "already_active",
  "student_not_found",
  "product_not_found",
  "enrolled_by_required",
  "order_required",
];

export class SupabaseEnrollmentRepository implements IEnrollmentRepository {
  // 1. DECLARACIÓN DE PROPIEDAD
  // Reservamos el espacio para el cliente de Supabase.
  private readonly supabase: SupabaseClient;

  // 2. CONSTRUCTOR TRADICIONAL
  // Recibimos el cliente inyectado desde afuera y lo guardamos.
  constructor(supabaseClient: SupabaseClient) {
    this.supabase = supabaseClient;
  }

  // 3. MÉTODO DEL CONTRATO: LISTADO DE MATRÍCULAS
  // Recibe el ID de Clerk de la alumna y promete devolver su lista de matrículas activas.
  async findActiveByStudentId(studentId: ClerkUserId): Promise<Enrollment[]> {
    // -------------------------------------------------------------------------
    // PASO A: CONSULTA FILTRADA A LA BASE DE DATOS
    // Vamos a la tabla 'enrollments' y aplicamos dos filtros estrictos (.eq):
    // 1. Que el 'student_id' sea igual al de la alumna que inició sesión.
    // 2. Que el 'status' sea exactamente 'active'.
    // -------------------------------------------------------------------------
    const respuesta = await this.supabase
      .from("enrollments")
      .select("*")
      .eq("student_id", studentId)
      .eq("status", "active");

    // -------------------------------------------------------------------------
    // PASO B: CONTROL DE ERRORES
    // Si la base de datos se cayó, fallaron los permisos (RLS) o hay mala sintaxis,
    // cortamos el flujo y avisamos qué pasó.
    // -------------------------------------------------------------------------
    if (respuesta.error) {
      throw new Error(
        `Error cargando matrículas desde Supabase: ${respuesta.error.message}`,
      );
    }

    // -------------------------------------------------------------------------
    // PASO C: EXTRACCIÓN Y TRADUCCIÓN (Mapping uno a uno)
    // Extraemos las filas encontradas (.data) y preparamos nuestra lista limpia.
    // -------------------------------------------------------------------------
    const filasDeLaBaseDeDatos = respuesta.data;
    const listaDeMatriculasLimpia: Enrollment[] = [];

    // Recorremos las filas con un bucle FOR tradicional
    for (const fila of filasDeLaBaseDeDatos) {
      // Construimos el objeto traduciendo cada columna de snake_case a camelCase
      const matriculaTraducida: Enrollment = {
        id: fila.id,
        studentId: fila.student_id,
        productId: fila.product_id,

        orderId: fila.order_id,
        source: fila.source,
        enrolledBy: fila.enrolled_by,

        status: fila.status,
        startedAt: fila.started_at,
        expiresAt: fila.expires_at,

        sessionsTotal: fila.sessions_total,
        sessionsUsed: fila.sessions_used,

        notes: fila.notes,
        createdAt: fila.created_at,
        updatedAt: fila.updated_at,
      };

      // Guardamos la matrícula ya formateada en nuestra lista de salida
      listaDeMatriculasLimpia.push(matriculaTraducida);
    }
    // -------------------------------------------------------------------------
    // PASO D: RETORNO DE DATOS
    // Devolvemos las matrículas en el formato exacto que el Core y el Caso de Uso esperan.
    // -------------------------------------------------------------------------
    return listaDeMatriculasLimpia;
  }

  // 3b. LISTADO COMPLETO (todas las matrículas, sin filtrar por estado)
  // Para administración: incluye vencidas, canceladas y pendientes.
  async findAllByStudentId(studentId: ClerkUserId): Promise<Enrollment[]> {
    const respuesta = await this.supabase
      .from("enrollments")
      .select("*")
      .eq("student_id", studentId)
      .order("started_at", { ascending: false });

    if (respuesta.error) {
      throw new Error(
        `Error cargando todas las matrículas desde Supabase: ${respuesta.error.message}`,
      );
    }

    return (respuesta.data ?? []).map((fila) => this.rowToDomain(fila));
  }

  // 4. OTRO MÉTODO DEL CONTRATO: VERIFICACIÓN DE ACCESO
  // Recupera la matrícula activa correspondiente a un producto específico.
  async findActiveByStudentAndProduct(
    studentId: ClerkUserId,
    productId: UUID,
  ): Promise<Enrollment | null> {
    // -------------------------------------------------------------------------
    // PASO A: CONSULTA PARA UN ÚNICO REGISTRO
    // Aplicamos tres filtros: alumna, producto y estado activo.
    // Usamos .maybeSingle() en lugar de .single() porque es perfectamente
    // válido y normal que no exista matrícula (devuelve null sin lanzar error).
    // -------------------------------------------------------------------------
    const respuesta = await this.supabase
      .from("enrollments")
      .select("*")
      .eq("student_id", studentId)
      .eq("product_id", productId)
      .eq("status", "active")
      .maybeSingle();

    // -------------------------------------------------------------------------
    // PASO B: CONTROL DE ERRORES
    // -------------------------------------------------------------------------
    if (respuesta.error) {
      throw new Error(
        `Error verificando acceso al producto en Supabase: ${respuesta.error.message}`,
      );
    }

    // -------------------------------------------------------------------------
    // PASO C: COMPROBACIÓN DE EXISTENCIA
    // Si la alumna no compró esto o ya expiró, data será null.
    // En ese caso, cortamos rápido y devolvemos null al Caso de Uso.
    // -------------------------------------------------------------------------
    if (!respuesta.data) {
      return null;
    }

    // -------------------------------------------------------------------------
    // PASO D: EXTRACCIÓN Y TRADUCCIÓN (Mapping de un solo objeto)
    // Extraemos la única fila encontrada y la traducimos a nuestro formato Core.
    // -------------------------------------------------------------------------
    const fila = respuesta.data;

    const matriculaTraducida: Enrollment = {
      id: fila.id,
      studentId: fila.student_id,
      productId: fila.product_id,
      orderId: fila.order_id,
      source: fila.source,
      enrolledBy: fila.enrolled_by,
      status: fila.status,
      startedAt: fila.started_at,
      expiresAt: fila.expires_at,
      sessionsTotal: fila.sessions_total,
      sessionsUsed: fila.sessions_used,
      notes: fila.notes,
      createdAt: fila.created_at,
      updatedAt: fila.updated_at,
    };

    // -------------------------------------------------------------------------
    // PASO E: RETORNO DE DATOS
    // -------------------------------------------------------------------------
    return matriculaTraducida;
  }

  // 5. OTORGAR / RENOVAR ACCESO (RPC)
  // Toda la regla vive en SQL (fn_grant_product_access): acá solo se invoca la
  // función y se traduce su JSONB al resultado de dominio.
  async grantProductAccess(
    input: GrantProductAccessInput,
  ): Promise<GrantProductAccessResult> {
    const { data, error } = await this.supabase.rpc("fn_grant_product_access", {
      p_student_id: input.studentId,
      p_product_id: input.productId,
      p_source: input.source,
      p_order_id: input.orderId ?? null,
      p_enrolled_by: input.enrolledBy ?? null,
      p_notes: input.notes ?? null,
    });

    // Falla técnica: red, permisos (guard 42501), producto sin duración, etc.
    if (error) {
      throw new Error(`Error en RPC fn_grant_product_access: ${error.message}`);
    }

    const result = data as GrantRpcResult | null;

    if (result?.success) {
      if (!result.action || !result.enrollment_id || !result.expires_at) {
        throw new Error(
          "Respuesta incompleta de fn_grant_product_access (éxito sin datos).",
        );
      }
      return {
        success: true,
        action: result.action,
        enrollmentId: result.enrollment_id,
        expiresAt: result.expires_at,
      };
    }

    const reason = result?.reason as
      | GrantProductAccessFailureReason
      | undefined;
    if (!reason || !FAILURE_REASONS.includes(reason)) {
      throw new Error(
        `Respuesta inesperada de fn_grant_product_access: ${JSON.stringify(data)}`,
      );
    }

    if (reason === "already_active") {
      if (!result?.expires_at) {
        throw new Error(
          "already_active sin expires_at en fn_grant_product_access.",
        );
      }
      return { success: false, reason, expiresAt: result.expires_at };
    }

    return { success: false, reason };
  }

  // 6. CANCELAR ACCESO (RPC)
  // La regla vive en SQL (fn_revoke_product_access): acá solo se invoca y se
  // traduce su JSONB. No borra nada: solo cancela y desactiva accesos.
  async revokeProductAccess(
    input: RevokeProductAccessInput,
  ): Promise<RevokeProductAccessResult> {
    const { data, error } = await this.supabase.rpc(
      "fn_revoke_product_access",
      {
        p_enrollment_id: input.enrollmentId,
        p_notes: input.notes ?? null,
      },
    );

    // Falla técnica: red, permisos (guard 42501), etc.
    if (error) {
      throw new Error(
        `Error en RPC fn_revoke_product_access: ${error.message}`,
      );
    }

    const result = data as {
      success: boolean;
      enrollment_id?: string;
      reason?: string;
    } | null;

    if (result?.success && result.enrollment_id) {
      return { success: true, enrollmentId: result.enrollment_id };
    }
    if (result && !result.success && result.reason === "enrollment_not_found") {
      return { success: false, reason: "enrollment_not_found" };
    }

    throw new Error(
      `Respuesta inesperada de fn_revoke_product_access: ${JSON.stringify(data)}`,
    );
  }

  // TRADUCTOR (Mapper) para los métodos nuevos
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private rowToDomain(fila: any): Enrollment {
    return {
      id: fila.id,
      studentId: fila.student_id,
      productId: fila.product_id,
      orderId: fila.order_id,
      source: fila.source,
      enrolledBy: fila.enrolled_by,
      status: fila.status,
      startedAt: fila.started_at,
      expiresAt: fila.expires_at,
      sessionsTotal: fila.sessions_total,
      sessionsUsed: fila.sessions_used,
      notes: fila.notes,
      createdAt: fila.created_at,
      updatedAt: fila.updated_at,
    };
  }
}
