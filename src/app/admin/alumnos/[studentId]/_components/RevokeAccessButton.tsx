// ============================================================
// src/app/admin/alumnos/[studentId]/_components/RevokeAccessButton.tsx
// ============================================================
"use client";

import { useState, useTransition } from "react";
import { Loader2, ShieldOff } from "lucide-react";
import { revokeAccessAction } from "../_actions/revoke-access.action";
import type { ClerkUserId, UUID } from "@/core/entities/shared";

interface RevokeAccessButtonProps {
  studentId: ClerkUserId;
  enrollmentId: UUID;
  productName: string;
}

type ActionResult = Awaited<ReturnType<typeof revokeAccessAction>>;

function toErrorMessage(
  result: Extract<ActionResult, { success: false }>,
): string {
  switch (result.reason) {
    case "enrollment_not_found":
      return "No se encontró la matrícula. Recargá la página.";
    case "forbidden":
      return "No tenés permiso para hacer esto.";
    default:
      return "No se pudo cancelar el acceso. Probá de nuevo en unos minutos.";
  }
}

export function RevokeAccessButton({
  studentId,
  enrollmentId,
  productName,
}: RevokeAccessButtonProps) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    setError(null);
    startTransition(async () => {
      const result = await revokeAccessAction({
        studentId,
        enrollmentId,
        notes,
      });
      if (result.success) {
        // La acción refresca la página: la matrícula pasa a "Cancelada".
        setOpen(false);
        setNotes("");
        return;
      }
      setError(toErrorMessage(result));
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/5 px-2.5 py-1 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/15"
      >
        <ShieldOff className="h-3.5 w-3.5" />
        Cancelar acceso
      </button>
    );
  }

  return (
    <div className="flex w-72 max-w-full flex-col gap-3 rounded-xl border border-red-500/20 bg-black/20 p-3">
      <p className="text-xs leading-relaxed text-white/70">
        Vas a cancelar el acceso a{" "}
        <strong className="text-white">{productName}</strong>. La alumna lo
        pierde ahora. Si es un programa, también pierde los cursos y talleres
        que incluye. Se conservan su progreso y sus entregas, y se puede volver
        a asignar.{" "}
        <strong>No cancela las sesiones individuales ya reservadas.</strong>
      </p>

      <input
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        disabled={isPending}
        placeholder="Motivo (opcional): ej. pago devuelto"
        className="rounded-lg border border-white/10 bg-black/20 p-2 text-xs text-white placeholder:text-white/25 focus:border-guarida-violet/50 focus:outline-none"
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isPending}
          className="flex items-center gap-1.5 rounded-lg bg-red-500/80 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Confirmar cancelación
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          disabled={isPending}
          className="rounded-lg px-3 py-1.5 text-xs text-white/60 transition-colors hover:text-white disabled:opacity-50"
        >
          Volver
        </button>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
