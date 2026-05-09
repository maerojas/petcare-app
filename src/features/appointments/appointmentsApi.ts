import { supabase } from "../../lib/supabase";

export type AppointmentRow = {
  id: string;
  user_id: string;
  pet_id: string;
  fecha: string;
  motivo: string;
  notas: string | null;
  created_at: string;
};

export async function listAppointments(petId: string) {
  const { data, error } = await supabase
    .from("vet_appointments")
    .select("*")
    .eq("pet_id", petId)
    .order("fecha", { ascending: false });
  if (error) throw error;
  return data as AppointmentRow[];
}

export async function createAppointment(input: {
  user_id: string;
  pet_id: string;
  fecha: string;
  motivo: string;
  notas?: string | null;
}) {
  const { data, error } = await supabase
    .from("vet_appointments")
    .insert({
      user_id: input.user_id,
      pet_id: input.pet_id,
      fecha: input.fecha,
      motivo: input.motivo,
      notas: input.notas ?? null,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as AppointmentRow;
}

