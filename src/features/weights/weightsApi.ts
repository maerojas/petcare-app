import { supabase } from "../../lib/supabase";

export type WeightRow = {
  id: string;
  user_id: string;
  pet_id: string;
  fecha: string;
  peso_kg: number;
  created_at: string;
};

type WeightRowDb = Omit<WeightRow, "peso_kg"> & { peso_kg: number | string };

function coerceWeightRow(row: WeightRowDb): WeightRow {
  return { ...row, peso_kg: Number(row.peso_kg) };
}

export async function listWeights(petId: string) {
  const { data, error } = await supabase
    .from("weights")
    .select("*")
    .eq("pet_id", petId)
    .order("fecha", { ascending: true });
  if (error) throw error;
  return (data as WeightRowDb[]).map(coerceWeightRow);
}

export async function upsertWeight(input: { user_id: string; pet_id: string; fecha: string; peso_kg: number }) {
  const { data, error } = await supabase
    .from("weights")
    .upsert(
      {
        user_id: input.user_id,
        pet_id: input.pet_id,
        fecha: input.fecha,
        peso_kg: input.peso_kg,
      },
      { onConflict: "pet_id,fecha" },
    )
    .select("*")
    .single();
  if (error) throw error;
  return coerceWeightRow(data as WeightRowDb);
}

