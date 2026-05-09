import { getRequiredEnv } from "./env";

/**
 * Base de Edge Functions a partir de VITE_SUPABASE_URL (sin barra final).
 * Ej: https://xxx.supabase.co/functions/v1
 */
export function getSupabaseFunctionsV1BaseUrl(): string {
  const base = getRequiredEnv("VITE_SUPABASE_URL").trim().replace(/\/+$/, "");
  return `${base}/functions/v1`;
}

/** URL completa de invocación, ej: .../functions/v1/generate-raza */
export function getEdgeFunctionInvokeUrl(functionName: string): string {
  const name = functionName.replace(/^\/+/, "");
  return `${getSupabaseFunctionsV1BaseUrl()}/${name}`;
}
