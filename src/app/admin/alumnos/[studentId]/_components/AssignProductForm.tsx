// ============================================================
// src/app/admin/alumnos/[studentId]/_components/AssignProductForm.tsx
// ============================================================
"use client";

import { useState, useTransition } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { assignProductAction } from "../_actions/assign-product.action";
import type { ClerkUserId, ProductType, UUID } from "@/core/entities/shared";

interface AssignProductFormProps {
  studentId: ClerkUserId;
  products: { id: UUID; name: string; productType: ProductType }[];
}

type Message = { kind: "ok" | "info" | "error"; text: string };

const PRODUCT_TYPE_LABEL: Record<ProductType, string> = {
  course: "Curso",
  workshop: "Taller",
  program: "Programa",
};

// Hebe trabaja en hora argentina: se fija la zona para que la fecha no dependa
// de dónde corra el navegador.
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
  });

type ActionResult = Awaited<ReturnType<typeof assignProductAction>>;

function toMessage(result: ActionResult): Message {
  if (result.success) {
    return {
      kind: "ok",
      text:
        result.action === "created"
          ? `Asignado. Vence el ${formatDate(result.expiresAt)}.`
          : `Renovado. Vence el ${formatDate(result.expiresAt)}.`,
    };
  }

  switch (result.reason) {
    case "already_active":
      return {
        kind: "info",
        text: `Ya tiene acceso vigente hasta el ${formatDate(result.expiresAt)}. No se hizo ningún cambio.`,
      };
    case "student_not_found":
      return { kind: "error", text: "No se encontró a la alumna." };
    case "product_not_found":
      return { kind: "error", text: "No se encontró el producto." };
    case "forbidden":
      return { kind: "error", text: "No tenés permiso para hacer esto." };
    default:
      return {
        kind: "error",
        text: "No se pudo asignar el producto. Probá de nuevo en unos minutos.",
      };
  }
}

const MESSAGE_STYLE: Record<Message["kind"], string> = {
  ok: "text-guarida-sky",
  info: "text-amber-300",
  error: "text-red-400",
};

export function AssignProductForm({
  studentId,
  products,
}: AssignProductFormProps) {
  const [productId, setProductId] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    startTransition(async () => {
      const result = await assignProductAction({
        studentId,
        productId,
        notes,
      });
      setMessage(toMessage(result));
      if (result.success) setNotes("");
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-xl border border-white/10 bg-guarida-dark-violet p-5"
    >
      <h2 className="text-sm font-medium text-white/50">Asignar un producto</h2>

      <select
        value={productId}
        onChange={(e) => setProductId(e.target.value)}
        className="rounded-lg border border-white/10 bg-black/20 p-3 text-sm text-white focus:border-guarida-violet/50 focus:outline-none"
      >
        <option value="">Elegí un producto…</option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} · {PRODUCT_TYPE_LABEL[p.productType]}
          </option>
        ))}
      </select>

      <input
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Nota interna (opcional): ej. pagó en efectivo"
        className="rounded-lg border border-white/10 bg-black/20 p-3 text-sm text-white placeholder:text-white/25 focus:border-guarida-violet/50 focus:outline-none"
      />

      <button
        type="submit"
        disabled={isPending || !productId}
        className="flex w-fit items-center gap-2 rounded-lg bg-guarida-violet px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <UserPlus className="h-4 w-4" />
        )}
        Asignar
      </button>

      {message && (
        <p className={`text-xs ${MESSAGE_STYLE[message.kind]}`}>
          {message.text}
        </p>
      )}
    </form>
  );
}
