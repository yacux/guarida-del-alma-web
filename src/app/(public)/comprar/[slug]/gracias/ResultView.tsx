// ============================================================
// src/app/comprar/[slug]/gracias/ResultView.tsx
//
// Resultado de volver de PayPal. Presentacional.
// ============================================================
import Link from "next/link";

export type CheckoutResultKind =
  | "completed"
  | "completed_review"
  | "pending"
  | "failed"
  | "review"
  | "not_found"
  | "error";

interface ResultViewProps {
  kind: CheckoutResultKind;
  productName: string;
  slug: string;
  whatsappUrl: string | null;
}

const COPY: Record<CheckoutResultKind, { title: string; body: string }> = {
  completed: {
    title: "¡Pago confirmado!",
    body: "Ya tenés acceso. Podés empezar ahora desde tu aula virtual.",
  },
  completed_review: {
    title: "¡Pago confirmado!",
    body: "Ya registramos tu pago. Hebe va a revisar un detalle de tu compra y se pondrá en contacto si hace falta.",
  },
  pending: {
    title: "Estamos esperando la confirmación",
    body: "PayPal todavía está procesando tu pago. Puede demorar unos minutos: cuando se confirme vas a ver el producto en tu aula virtual. No hace falta que pagues de nuevo.",
  },
  failed: {
    title: "No pudimos confirmar el pago",
    body: "No se completó el cobro. Si te aparece un cargo en PayPal, escribile a Hebe y lo resolvemos.",
  },
  review: {
    title: "Recibimos tu pago",
    body: "Necesitamos revisarlo antes de habilitar el acceso. Hebe se va a poner en contacto con vos.",
  },
  not_found: {
    title: "No encontramos este pago",
    body: "Volvé a la página de compra para intentarlo de nuevo.",
  },
  error: {
    title: "Hubo un problema",
    body: "No pudimos verificar el pago en este momento. No se duplica nada: recargá esta página en un minuto.",
  },
};

export function ResultView({
  kind,
  productName,
  slug,
  whatsappUrl,
}: ResultViewProps) {
  const copy = COPY[kind];
  const granted = kind === "completed" || kind === "completed_review";
  const needsHelp = ["failed", "review", "error", "completed_review"].includes(
    kind,
  );

  return (
    <main className="mx-auto max-w-lg space-y-5 px-4 py-12 text-white">
      <p className="text-xs uppercase tracking-widest text-guarida-sky">
        {productName}
      </p>
      <h1 className="text-2xl font-semibold">{copy.title}</h1>
      <p className="text-sm leading-relaxed text-white/70">{copy.body}</p>

      <div className="flex flex-wrap gap-3">
        {granted && (
          <Link
            href={`/aula-virtual/${slug}`}
            className="rounded-lg bg-guarida-violet px-4 py-2 text-sm font-medium"
          >
            Ir a mi aula virtual
          </Link>
        )}
        {(kind === "failed" || kind === "not_found") && (
          <Link
            href={`/comprar/${slug}`}
            className="rounded-lg bg-guarida-violet px-4 py-2 text-sm font-medium"
          >
            Volver a la compra
          </Link>
        )}
        {(kind === "pending" || kind === "error") && (
          <Link
            href={`/aula-virtual`}
            className="rounded-lg border border-white/15 px-4 py-2 text-sm text-white/80"
          >
            Ir a mi aula virtual
          </Link>
        )}
        {needsHelp && whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-guarida-sky/30 px-4 py-2 text-sm text-guarida-sky"
          >
            Escribirle a Hebe
          </a>
        )}
      </div>
    </main>
  );
}
