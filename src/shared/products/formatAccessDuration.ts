// src/shared/products/formatAccessDuration.ts

export function formatAccessDuration(months?: number | null): string | null {
  if (months == null || months < 1) {
    return null;
  }

  return months === 1 ? "Acceso por 1 mes" : `Acceso por ${months} meses`;
}
