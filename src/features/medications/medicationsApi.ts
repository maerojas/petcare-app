import { supabase } from "../../lib/supabase";

export type MedicationRow = {
  id: string;
  user_id: string;
  pet_id: string;
  nombre: string;
  dosis: string | null;
  frecuencia: string | null;
  inicio: string | null;
  fin: string | null;
  notas: string | null;
  created_at: string;
};

export async function listMedications(petId: string) {
  const { data, error } = await supabase
    .from("medications")
    .select("*")
    .eq("pet_id", petId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as MedicationRow[];
}

export async function createMedication(input: {
  user_id: string;
  pet_id: string;
  nombre: string;
  dosis?: string | null;
  frecuencia?: string | null;
  inicio?: string | null;
  fin?: string | null;
  notas?: string | null;
}) {
  const { data, error } = await supabase
    .from("medications")
    .insert({
      user_id: input.user_id,
      pet_id: input.pet_id,
      nombre: input.nombre,
      dosis: input.dosis ?? null,
      frecuencia: input.frecuencia ?? null,
      inicio: input.inicio ?? null,
      fin: input.fin ?? null,
      notas: input.notas ?? null,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as MedicationRow;
}

