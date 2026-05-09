import { supabase } from "../../lib/supabase";

export type VaccineRow = {
  id: string;
  user_id: string;
  pet_id: string;
  nombre: string;
  fecha: string;
  proximo_vencimiento: string | null;
  notas: string | null;
  created_at: string;
};

export async function listVaccines(petId: string) {
  const { data, error } = await supabase
    .from("vaccines")
    .select("*")
    .eq("pet_id", petId)
    .order("fecha", { ascending: false });
  if (error) throw error;
  return data as VaccineRow[];
}

export async function createVaccine(input: {
  user_id: string;
  pet_id: string;
  nombre: string;
  fecha: string;
  proximo_vencimiento?: string | null;
  notas?: string | null;
}) {
  const { data, error } = await supabase
    .from("vaccines")
    .insert({
      user_id: input.user_id,
      pet_id: input.pet_id,
      nombre: input.nombre,
      fecha: input.fecha,
      proximo_vencimiento: input.proximo_vencimiento ?? null,
      notas: input.notas ?? null,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as VaccineRow;
}

