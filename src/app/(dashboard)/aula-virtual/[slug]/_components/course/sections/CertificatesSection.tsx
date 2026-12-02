// ============================================================
// src/app/(dashboard)/aula-virtual/[slug]/_components/course/sections/CertificatesSection.tsx
//
// Certificados del curso. Todo el proceso (solicitud, pago, documentación y
// entrega) se gestiona por fuera de la plataforma, por WhatsApp con Hebe:
// esta sección solo informa y deriva. No procesa pagos ni emite nada.
//
//  • Certificado de participación: lo ofrece SIEMPRE cada curso. Sin requisitos
//    académicos (no hace falta aprobar tareas ni completar el curso). Es pago.
//  • Certificado profesional: solo si el curso lo ofrece (hoy, Renacer). Requiere
//    acreditar un perfil profesional enviando un comprobante por WhatsApp. Es pago.
//
// El número de Hebe sale de NEXT_PUBLIC_HEBE_WHATSAPP_NUMBER (no hay números
// escritos en el código). Si falta, se muestra el texto sin botón.
// ============================================================

import { Award, BadgeCheck, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/shared/whatsapp/buildWhatsAppUrl";

interface CertificatesSectionProps {
  courseName: string;
  offersProfessionalCertificate: boolean;
}

interface CertificateCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  ctaLabel: string;
  href: string | null;
}

function CertificateCard({
  icon,
  title,
  description,
  ctaLabel,
  href,
}: CertificateCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-guarida-dark-violet p-5">
      <div className="flex items-center gap-2 text-guarida-gold">
        {icon}
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>

      <p className="text-sm leading-relaxed text-white/60">{description}</p>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex w-fit items-center gap-2 rounded-xl bg-guarida-gold/20 px-4 py-2 text-sm font-medium text-guarida-gold transition-opacity hover:opacity-80"
        >
          <MessageCircle className="h-4 w-4" />
          {ctaLabel}
        </a>
      ) : (
        <p className="mt-auto text-xs text-white/40">
          Escribile a Hebe por WhatsApp para solicitarlo.
        </p>
      )}
    </div>
  );
}

export function CertificatesSection({
  courseName,
  offersProfessionalCertificate,
}: CertificatesSectionProps) {
  // Se lee acá (y no al cargar el módulo) para respetar el valor del entorno.
  const hebeNumber = process.env.NEXT_PUBLIC_HEBE_WHATSAPP_NUMBER;

  const participationUrl = buildWhatsAppUrl(
    hebeNumber,
    `Hola Hebe! Quiero solicitar el certificado de participación del curso "${courseName}".`,
  );

  const professionalUrl = buildWhatsAppUrl(
    hebeNumber,
    `Hola Hebe! Quiero consultar por el certificado profesional del curso "${courseName}". Voy a enviarte el comprobante que acredita mi perfil profesional.`,
  );

  return (
    <section>
      <h2 className="mb-1 text-xl font-semibold text-white">Certificados</h2>
      <p className="mb-4 text-sm text-white/50">
        Los certificados se solicitan por WhatsApp y los gestiona Hebe
        directamente.
      </p>

      <div
        className={`grid grid-cols-1 gap-3 ${offersProfessionalCertificate ? "sm:grid-cols-2" : ""}`}
      >
        <CertificateCard
          icon={<Award className="h-5 w-5" />}
          title="Certificado de participación"
          description="Está disponible para todas las personas que cursan este curso. No requiere aprobar tareas ni cumplir ningún requisito académico. Es un certificado pago."
          ctaLabel="Solicitarlo por WhatsApp"
          href={participationUrl}
        />

        {offersProfessionalCertificate && (
          <CertificateCard
            icon={<BadgeCheck className="h-5 w-5" />}
            title="Certificado profesional"
            description="Está pensado para personas con un perfil profesional que les permite obtenerlo. Para solicitarlo, escribile a Hebe por WhatsApp y enviale un comprobante que acredite tu perfil. Es un certificado pago."
            ctaLabel="Consultar por WhatsApp"
            href={professionalUrl}
          />
        )}
      </div>
    </section>
  );
}
