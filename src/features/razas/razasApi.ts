import { getEdgeFunctionInvokeUrl } from "../../lib/edgeFunctionsUrl";
import { getRequiredEnv } from "../../lib/env";
import { supabase } from "../../lib/supabase";
import { normalizeBreedName } from "./normalize";

export type RazaRow = {
  id: string;
  especie: "perro" | "gato";
  nombre: string;
  nombre_normalizado: string;
  info: {
    alimentacion: string;
    cuidados: string;
    salud: string;
    temperamento: string;
  };
};

export async function getRazaFromCache(especie: "perro" | "gato", nombre: string) {
  const nombre_normalizado = normalizeBreedName(nombre);
  const { data, error } = await supabase
    .from("razas")
    .select("*")
    .eq("especie", especie)
    .eq("nombre_normalizado", nombre_normalizado)
    .maybeSingle();
  if (error) throw error;
  return data as RazaRow | null;
}

/**
 * Payload exacto que espera `generate-raza`: solo `especie` y `nombre` (sin `tipo` / `raza`).
 */
async function invokeGenerateRazaViaFetch(especie: "perro" | "gato", nombre: string) {
  const payload: { especie: "perro" | "gato"; nombre: string } = {
    especie,
    nombre: nombre.trim(),
  };

  const url = getEdgeFunctionInvokeUrl("generate-raza");
  const anonKey = getRequiredEnv("VITE_SUPABASE_ANON_KEY");
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const bearer = session?.access_token ?? anonKey;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${bearer}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (response.headers.get("x-relay-error") === "true") {
    throw new Error("Error del relay de Supabase al invocar la función Edge.");
  }

  const raw = await response.text();
  let parsed: unknown;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = raw;
  }

  if (!response.ok) {
    const msg =
      parsed && typeof parsed === "object" && "error" in parsed
        ? String((parsed as { error: unknown }).error)
        : raw || `${response.status} ${response.statusText}`;
    throw new Error(msg);
  }

  return parsed;
}

export async function getOrCreateRaza(especie: "perro" | "gato", nombre: string) {
  const cached = await getRazaFromCache(especie, nombre);
  if (cached) return { raza: cached, source: "cache" as const };

  const data = await invokeGenerateRazaViaFetch(especie, nombre);
  return data as { raza: RazaRow; source: "cache" | "claude" };
}

export async function getRazaById(id: string) {
  const { data, error } = await supabase.from("razas").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as RazaRow | null;
}

