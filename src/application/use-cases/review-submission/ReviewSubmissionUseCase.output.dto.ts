// src/application/use-cases/review-submission/ReviewSubmissionUseCase.output.dto.ts

import type { ModuleSubmissionFeedback } from "@/core/entities/Submission";

/**
 * Resultado de negocio de corregir una entrega.
 *
 *  - invalid_score:    la nota no es un entero entre 1 y 100.
 *  - not_found:        la entrega no existe o quien corrige no puede verla
 *                      (RLS: un profesor no ve entregas de productos ajenos;
 *                      es indistinguible de una inexistente).
 *  - already_reviewed: otra persona corrigió primero (Hebe u otro profesor).
 *                      Una entrega recibe UNA sola corrección final.
 *  - forbidden:        la base rechazó la escritura (permiso o firma ajena).
 */
export type ReviewSubmissionOutput =
  | { success: true; feedback: ModuleSubmissionFeedback }
  | {
      success: false;
      reason: "invalid_score" | "not_found" | "already_reviewed" | "forbidden";
    };
