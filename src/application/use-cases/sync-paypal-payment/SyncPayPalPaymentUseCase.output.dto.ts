// src/application/use-cases/sync-paypal-payment/SyncPayPalPaymentUseCase.output.dto.ts

/**
 *  - completed: cobrado y acceso otorgado. reviewReason ≠ null si Hebe debe
 *               revisarlo (ej. already_active, country_mismatch).
 *  - pending:   todavía sin aprobar o en proceso en PayPal: no se otorga nada.
 *  - failed:    rechazado, anulado o inconsistente: no se otorga nada.
 *  - review:    PayPal cobró pero algo no coincide (monto, moneda o referencia):
 *               NO se otorga el acceso y queda marcado para revisión manual.
 *  - not_found / forbidden: pago desconocido, o ajeno a quien consulta.
 */
export type SyncPayPalPaymentOutput =
  | { outcome: "completed"; reviewReason: string | null }
  | { outcome: "pending" }
  | { outcome: "failed" }
  | { outcome: "review"; reason: string }
  | { outcome: "not_found" }
  | { outcome: "forbidden" };
