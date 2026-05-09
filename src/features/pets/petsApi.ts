import { supabase } from "../../lib/supabase";

export type PetRow = {
  id: string;
  user_id: string;
  nombre: string;
  tipo: "perro" | "gato";
  raza_nombre: string;
  raza_id: string | null;
  nacimiento: string | null;
  created_at: string;
};

export async function listPets() {
  const { data, error } = await supabase
    .from("pets")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as PetRow[];
}

export async function createPet(input: {
  user_id: string;
  nombre: string;
  tipo: "perro" | "gato";
  raza_nombre: string;
  raza_id?: string | null;
  nacimiento?: string | null;
}) {
  const { data, error } = await supabase
    .from("pets")
    .insert({
      user_id: input.user_id,
      nombre: input.nombre,
      tipo: input.tipo,
      raza_nombre: input.raza_nombre,
      raza_id: input.raza_id ?? null,
      nacimiento: input.nacimiento ?? null,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as PetRow;
}

export async function getPet(petId: string) {
  const { data, error } = await supabase.from("pets").select("*").eq("id", petId).single();
  if (error) throw error;
  return data as PetRow;
}

export async function updatePetRaza(
  petId: string,
  input: { raza_id: string; raza_nombre?: string },
) {
  const { data, error } = await supabase
    .from("pets")
    .update({
      raza_id: input.raza_id,
      ...(input.raza_nombre != null ? { raza_nombre: input.raza_nombre } : {}),
    })
    .eq("id", petId)
    .select("*")
    .single();
  if (error) throw error;
  return data as PetRow;
}

export async function deletePet(petId: string) {
  const { error } = await supabase.from("pets").delete().eq("id", petId);
  if (error) throw error;
}

