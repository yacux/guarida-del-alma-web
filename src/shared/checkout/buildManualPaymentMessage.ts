// ============================================================
// src/shared/checkout/buildManualPaymentMessage.ts
//
// Mensaje prearmado para coordinar el pago manual por WhatsApp. Lleva el
// producto, el precio que vio la persona (el de su grupo) y el email con el que
// está registrada, para que Hebe la encuentre y le asigne el producto.
// ============================================================

export function buildManualPaymentMessage(input: {
  productName: string;
  /** Ya formateado, ej. "US$ 45" o "$ 300.000". */
  priceLabel: string;
  email: string | null;
}): string {
  const emailPart = input.email
    ? ` Mi email en la plataforma es ${input.email}.`
    : "";

  return (
    `Hola Hebe! Quiero comprar "${input.productName}" (${input.priceLabel}).` +
    `${emailPart} ¿Cómo coordinamos el pago por transferencia?`
  );
}
