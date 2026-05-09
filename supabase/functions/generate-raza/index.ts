/// <reference lib="deno.ns" />

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
} as const;

type BreedInfo = {
  alimentacion: string;
  cuidados: string;
  salud: string;
  temperamento: string;
};

function normalizeBreedName(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\.$/, "");
}

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body, null, 2), {
    headers: { ...corsHeaders, "content-type": "application/json; charset=utf-8", ...(init?.headers ?? {}) },
    ...init,
  });
}

async function generateWithClaude(especie: "perro" | "gato", nombre: string): Promise<BreedInfo> {
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) throw new Error("Missing ANTHROPIC_API_KEY");

  const prompt = `
Generá info breve y práctica para la raza "${nombre}" (${especie}).
Devolvé SOLO JSON válido con estas claves exactas:
- alimentacion
- cuidados
- salud
- temperamento
Todo en español, 3-6 líneas por campo, sin markdown.
`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 700,
      temperature: 0.2,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Claude error ${res.status}: ${t}`);
  }

  const data = await res.json();
  const text = data?.content?.[0]?.text;
  if (typeof text !== "string") throw new Error("Claude response missing text");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Best-effort: attempt to extract JSON block
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) parsed = JSON.parse(text.slice(start, end + 1));
    else throw new Error("Claude response was not JSON");
  }

  const obj = parsed as Partial<BreedInfo>;
  if (!obj.alimentacion || !obj.cuidados || !obj.salud || !obj.temperamento) {
    throw new Error("Claude JSON missing required keys");
  }
  return {
    alimentacion: String(obj.alimentacion),
    cuidados: String(obj.cuidados),
    salud: String(obj.salud),
    temperamento: String(obj.temperamento),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, { status: 405 });

  try {
    const { especie, nombre } = (await req.json()) as { especie?: string; nombre?: string };
    if (especie !== "perro" && especie !== "gato") return jsonResponse({ error: "Invalid especie" }, { status: 400 });
    if (!nombre || typeof nombre !== "string") return jsonResponse({ error: "Invalid nombre" }, { status: 400 });

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const nombre_normalizado = normalizeBreedName(nombre);

    const { data: existing, error: findErr } = await admin
      .from("razas")
      .select("*")
      .eq("especie", especie)
      .eq("nombre_normalizado", nombre_normalizado)
      .maybeSingle();

    if (findErr) throw findErr;
    if (existing) return jsonResponse({ raza: existing, source: "cache" });

    const info = await generateWithClaude(especie, nombre);

    const { data: inserted, error: upsertErr } = await admin
      .from("razas")
      .insert({
        especie,
        nombre,
        nombre_normalizado,
        info,
      })
      .select("*")
      .single();

    if (upsertErr) throw upsertErr;
    return jsonResponse({ raza: inserted, source: "claude" });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Unexpected error" },
      { status: 500 },
    );
  }
});

