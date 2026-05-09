import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

function requiredEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

function normalizeBreedName(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\.$/, "");
}

async function generateWithClaude({ especie, nombre }) {
  const apiKey = requiredEnv("ANTHROPIC_API_KEY");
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
      model: "claude-3-5-sonnet-latest",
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

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) parsed = JSON.parse(text.slice(start, end + 1));
    else throw new Error("Claude response was not JSON");
  }

  for (const k of ["alimentacion", "cuidados", "salud", "temperamento"]) {
    if (!parsed?.[k]) throw new Error(`Claude JSON missing key: ${k}`);
  }
  return parsed;
}

const RAZAS_AR = [
  // Perros (muy comunes en Argentina)
  { especie: "perro", nombre: "Caniche" },
  { especie: "perro", nombre: "Ovejero Alemán" },
  { especie: "perro", nombre: "Labrador Retriever" },
  { especie: "perro", nombre: "Golden Retriever" },
  { especie: "perro", nombre: "Bulldog Francés" },
  { especie: "perro", nombre: "Bulldog Inglés" },
  { especie: "perro", nombre: "Dogo Argentino" },
  { especie: "perro", nombre: "Cocker Spaniel" },
  { especie: "perro", nombre: "Beagle" },
  { especie: "perro", nombre: "Boxer" },
  { especie: "perro", nombre: "Rottweiler" },
  { especie: "perro", nombre: "Schnauzer" },
  { especie: "perro", nombre: "Pitbull (American Pit Bull Terrier)" },
  { especie: "perro", nombre: "Yorkshire Terrier" },
  { especie: "perro", nombre: "Shih Tzu" },
  { especie: "perro", nombre: "Chihuahua" },
  { especie: "perro", nombre: "Pug" },
  { especie: "perro", nombre: "Dachshund (Salchicha)" },
  { especie: "perro", nombre: "Bichón Frisé" },
  { especie: "perro", nombre: "Border Collie" },
  { especie: "perro", nombre: "Husky Siberiano" },
  { especie: "perro", nombre: "Pastor Belga (Malinois)" },
  { especie: "perro", nombre: "Doberman" },
  { especie: "perro", nombre: "Akita" },
  { especie: "perro", nombre: "Shar Pei" },

  // Gatos (comunes)
  { especie: "gato", nombre: "Siamés" },
  { especie: "gato", nombre: "Persa" },
  { especie: "gato", nombre: "Maine Coon" },
  { especie: "gato", nombre: "Bengalí" },
  { especie: "gato", nombre: "Sphynx" },
];

async function main() {
  const url = requiredEnv("SUPABASE_URL");
  const serviceRole = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  const supabase = createClient(url, serviceRole, { auth: { persistSession: false } });

  console.log(`Seeding razas: ${RAZAS_AR.length}`);

  for (const item of RAZAS_AR) {
    const nombre_normalizado = normalizeBreedName(item.nombre);

    const { data: existing, error: findErr } = await supabase
      .from("razas")
      .select("id, especie, nombre, nombre_normalizado")
      .eq("especie", item.especie)
      .eq("nombre_normalizado", nombre_normalizado)
      .maybeSingle();

    if (findErr) throw findErr;
    if (existing) {
      console.log(`- OK (cache): ${item.especie} / ${item.nombre}`);
      continue;
    }

    console.log(`- Generando: ${item.especie} / ${item.nombre}`);
    const info = await generateWithClaude(item);

    const { error: insErr } = await supabase.from("razas").insert({
      especie: item.especie,
      nombre: item.nombre,
      nombre_normalizado,
      info,
    });

    if (insErr) throw insErr;
    console.log(`  -> Insertada`);
  }

  console.log("Seed completo.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

