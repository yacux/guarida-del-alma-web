// ============================================================
// src/app/admin/alumnos/[studentId]/page.tsx
// ============================================================
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { can } from "@/core/auth/can";
import { Permission } from "@/core/auth/permission";
import { createSupabaseServerClient } from "@/infrastructure/config/supabaseServerClient";
import { SupabaseProfileRepository } from "@/infrastructure/repositories/supabase-profile.repository";
import { SupabaseEnrollmentRepository } from "@/infrastructure/repositories/supabase-enrollment.repository";
import { SupabaseProductRepository } from "@/infrastructure/repositories/supabase-product.repository";
import { GetStudentDetailUseCase } from "@/application/use-cases/get-student-detail/GetStudentDetailUseCase";
import type { EnrollmentDisplayState } from "@/core/entities/Enrollment";
import type { ProductType } from "@/core/entities/shared";
import { AssignProductForm } from "./_components/AssignProductForm";
import { RevokeAccessButton } from "./_components/RevokeAccessButton";

interface Props {
  params: Promise<{ studentId: string }>;
}

const STATE_LABEL: Record<EnrollmentDisplayState, string> = {
  active: "Vigente",
  expired: "Vencida",
  cancelled: "Cancelada",
  pending: "Pendiente",
};

const STATE_STYLE: Record<EnrollmentDisplayState, string> = {
  active: "bg-guarida-sky/10 text-guarida-sky",
  expired: "bg-red-500/10 text-red-400",
  cancelled: "bg-white/10 text-white/50",
  pending: "bg-amber-400/10 text-amber-300",
};

const TYPE_LABEL: Record<ProductType, string> = {
  course: "Curso",
  workshop: "Taller",
  program: "Programa",
};

// La fecha se fija en hora argentina: el servidor corre en UTC y sin esto un
// vencimiento a la noche se mostraría con un día de diferencia.
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });

export default async function StudentDetailPage({ params }: Props) {
  const { studentId } = await params;
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  // Asignar y cancelar accesos es solo de administración (un profesor no puede).
  const canManageEnrollments = can(
    sessionClaims?.metadata?.role,
    Permission.ManageEnrollments,
  );

  const client = await createSupabaseServerClient();
  const result = await new GetStudentDetailUseCase(
    new SupabaseProfileRepository(client),
    new SupabaseEnrollmentRepository(client),
    new SupabaseProductRepository(client),
  ).execute(studentId);

  if (!result) notFound();
  const { profile, enrollments, assignableProducts } = result;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-xl font-semibold text-white">{profile.username}</h1>
        <p className="text-sm text-white/50">{profile.email}</p>
      </div>

      {canManageEnrollments && (
        <AssignProductForm studentId={studentId} products={assignableProducts} />
      )}

      {!canManageEnrollments && (
        <p className="text-sm text-white/40">
          Ves a esta alumna porque cursa uno de tus productos. Las matrículas y
          los pagos los gestiona administración.
        </p>
      )}

      {canManageEnrollments && (
      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-white/50">Matrículas</h2>

        {enrollments.length === 0 && (
          <p className="text-sm text-white/40">Todavía no tiene productos.</p>
        )}

        {enrollments.map(({ enrollment: e, productName, productType, displayState }) => (
          <div
            key={e.id}
            className="flex items-start justify-between gap-4 rounded-xl border border-white/5 bg-guarida-dark-violet p-4"
          >
            <div className="min-w-0">
              <p className="text-sm text-white">
                {productName}
                {productType && (
                  <span className="ml-2 text-xs text-white/40">
                    {TYPE_LABEL[productType]}
                  </span>
                )}
              </p>
              <p className="text-xs text-white/40">
                Desde {formatDate(e.startedAt)} · Vence {formatDate(e.expiresAt)}
              </p>
              <p className="text-xs text-white/30">
                {e.source === "admin_direct" ? "Asignada manualmente" : "Pago online"}
                {e.sessionsTotal > 0 &&
                  ` · Sesiones: ${e.sessionsUsed}/${e.sessionsTotal}`}
              </p>
              {e.notes && (
                <p className="mt-1 whitespace-pre-line text-xs text-white/50">
                  “{e.notes}”
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-col items-end gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${STATE_STYLE[displayState]}`}
              >
                {STATE_LABEL[displayState]}
              </span>

              {canManageEnrollments && displayState !== "cancelled" && (
                <RevokeAccessButton
                  studentId={studentId}
                  enrollmentId={e.id}
                  productName={productName}
                />
              )}
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
