// ============================================================
// src/infrastructure/config/supabaseServiceRoleClient.ts
//
// Cliente con la service role key: SALTEA RLS. Solo para código de servidor que
// ya verificó quién es la persona (webhooks, creación de órdenes y pagos).
// "server-only" hace fallar el build si algún componente de cliente lo importa:
// la clave nunca debe llegar al navegador.
// ============================================================
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function createSupabaseServiceRoleClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno.",
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
