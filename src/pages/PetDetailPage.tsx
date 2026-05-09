import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { useAuth } from "../app/auth/authContext";
import { deletePet, getPet, updatePetRaza } from "../features/pets/petsApi";
import { getOrCreateRaza, getRazaById } from "../features/razas/razasApi";
import { createVaccine, listVaccines } from "../features/vaccines/vaccinesApi";
import { createAppointment, listAppointments } from "../features/appointments/appointmentsApi";
import { createMedication, listMedications } from "../features/medications/medicationsApi";
import { listWeights, upsertWeight } from "../features/weights/weightsApi";

export function PetDetailPage() {
  const { petId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();

  const petQ = useQuery({
    queryKey: ["pet", petId],
    queryFn: async () => {
      if (!petId) throw new Error("Missing petId");
      return await getPet(petId);
    },
    enabled: !!petId,
  });

  const vaccinesQ = useQuery({
    queryKey: ["vaccines", petId],
    queryFn: async () => {
      if (!petId) throw new Error("Missing petId");
      return await listVaccines(petId);
    },
    enabled: !!petId,
  });

  const apptsQ = useQuery({
    queryKey: ["appts", petId],
    queryFn: async () => {
      if (!petId) throw new Error("Missing petId");
      return await listAppointments(petId);
    },
    enabled: !!petId,
  });

  const medsQ = useQuery({
    queryKey: ["meds", petId],
    queryFn: async () => {
      if (!petId) throw new Error("Missing petId");
      return await listMedications(petId);
    },
    enabled: !!petId,
  });

  const weightsQ = useQuery({
    queryKey: ["weights", petId],
    queryFn: async () => {
      if (!petId) throw new Error("Missing petId");
      return await listWeights(petId);
    },
    enabled: !!petId,
  });

  const razaQ = useQuery({
    queryKey: ["raza", petQ.data?.raza_id],
    queryFn: async () => {
      const id = petQ.data?.raza_id;
      if (!id) return null;
      return await getRazaById(id);
    },
    enabled: !!petQ.data?.raza_id,
  });

  const [vNombre, setVNombre] = useState("");
  const [vFecha, setVFecha] = useState("");
  const [vProx, setVProx] = useState("");

  const [aFecha, setAFecha] = useState("");
  const [aMotivo, setAMotivo] = useState("");

  const [mNombre, setMNombre] = useState("");
  const [mDosis, setMDosis] = useState("");
  const [mFreq, setMFreq] = useState("");

  const [wFecha, setWFecha] = useState("");
  const [wKg, setWKg] = useState("");

  const canCreate = useMemo(() => !!(petId && user), [petId, user]);

  const addVaccineM = useMutation({
    mutationFn: async () => {
      if (!canCreate || !petId || !user) throw new Error("No auth");
      if (!vNombre.trim() || !vFecha) throw new Error("Completá nombre y fecha");
      return await createVaccine({
        user_id: user.id,
        pet_id: petId,
        nombre: vNombre.trim(),
        fecha: vFecha,
        proximo_vencimiento: vProx ? vProx : null,
      });
    },
    onSuccess: async () => {
      setVNombre("");
      setVFecha("");
      setVProx("");
      await qc.invalidateQueries({ queryKey: ["vaccines", petId] });
    },
  });

  const addApptM = useMutation({
    mutationFn: async () => {
      if (!canCreate || !petId || !user) throw new Error("No auth");
      if (!aFecha || !aMotivo.trim()) throw new Error("Completá fecha y motivo");
      return await createAppointment({ user_id: user.id, pet_id: petId, fecha: aFecha, motivo: aMotivo.trim() });
    },
    onSuccess: async () => {
      setAFecha("");
      setAMotivo("");
      await qc.invalidateQueries({ queryKey: ["appts", petId] });
    },
  });

  const addMedM = useMutation({
    mutationFn: async () => {
      if (!canCreate || !petId || !user) throw new Error("No auth");
      if (!mNombre.trim()) throw new Error("Completá el nombre");
      return await createMedication({
        user_id: user.id,
        pet_id: petId,
        nombre: mNombre.trim(),
        dosis: mDosis ? mDosis : null,
        frecuencia: mFreq ? mFreq : null,
      });
    },
    onSuccess: async () => {
      setMNombre("");
      setMDosis("");
      setMFreq("");
      await qc.invalidateQueries({ queryKey: ["meds", petId] });
    },
  });

  const upsertWeightM = useMutation({
    mutationFn: async () => {
      if (!canCreate || !petId || !user) throw new Error("No auth");
      if (!wFecha || !wKg) throw new Error("Completá fecha y peso");
      const kg = Number(wKg);
      if (!Number.isFinite(kg) || kg <= 0) throw new Error("Peso inválido");
      return await upsertWeight({ user_id: user.id, pet_id: petId, fecha: wFecha, peso_kg: kg });
    },
    onSuccess: async () => {
      setWFecha("");
      setWKg("");
      await qc.invalidateQueries({ queryKey: ["weights", petId] });
    },
  });

  const loadRazaM = useMutation({
    mutationFn: async () => {
      if (!petId || !petQ.data) throw new Error("Sin mascota");
      const { raza } = await getOrCreateRaza(petQ.data.tipo, petQ.data.raza_nombre);
      return await updatePetRaza(petId, {
        raza_id: raza.id,
        raza_nombre: raza.nombre,
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["pet", petId] });
      await qc.invalidateQueries({ queryKey: ["pets"] });
      await qc.invalidateQueries({ queryKey: ["raza"] });
    },
  });

  const deletePetM = useMutation({
    mutationFn: async () => {
      if (!petId) throw new Error("Missing id");
      await deletePet(petId);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["pets"] });
      await qc.removeQueries({ queryKey: ["pet", petId] });
      navigate("/app/pets", { replace: true });
    },
  });

  return (
    <div className="space-y-4">
      <div className="pc-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="pc-h1">{petQ.data?.nombre ?? "Mascota"}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {petQ.isLoading
                ? "Cargando…"
                : petQ.isError
                  ? "No se pudo cargar"
                  : `${petQ.data?.tipo ?? "—"} · ${petQ.data?.raza_nombre ?? "—"}`}
            </p>
            {!petQ.isLoading && petQ.data ? (
              <>
                <button
                  type="button"
                  className="mt-4 w-full rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 shadow-sm hover:bg-red-50 active:bg-red-100 disabled:opacity-60"
                  disabled={deletePetM.isPending}
                  onClick={() => {
                    const name = petQ.data?.nombre;
                    if (!petId || !name) return;
                    if (!window.confirm(`¿Estás seguro que querés eliminar a ${name}?`)) return;
                    deletePetM.mutate();
                  }}
                >
                  {deletePetM.isPending ? "Eliminando…" : "Eliminar mascota"}
                </button>
                {deletePetM.isError ? (
                  <p className="mt-2 text-sm font-semibold text-red-700">
                    {deletePetM.error instanceof Error ? deletePetM.error.message : "No se pudo eliminar"}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
          <Link to="/app/pets" className="pc-btn-ghost whitespace-nowrap">
            Volver
          </Link>
        </div>
      </div>

      {!petQ.isLoading && petQ.data ? (
        <div className="pc-card p-5">
          <h2 className="pc-h2">Información de la raza</h2>
          <p className="mt-1 text-sm text-slate-600">
            Raza indicada: <span className="font-semibold text-slate-800">{petQ.data.raza_nombre}</span>
          </p>

          {!petQ.data.raza_id ? (
            <>
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
                La ficha de raza está pendiente. Podés intentar cargarla desde Supabase / Claude (requiere Edge
                Function configurada).
              </div>
              <button
                type="button"
                className="pc-btn-primary mt-3 w-full"
                disabled={loadRazaM.isPending || petQ.isLoading}
                onClick={() => loadRazaM.mutate()}
              >
                {loadRazaM.isPending ? "Cargando…" : "Cargar info de raza"}
              </button>
              {loadRazaM.isError ? (
                <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                  {loadRazaM.error instanceof Error ? loadRazaM.error.message : "No se pudo cargar la ficha"}
                </div>
              ) : null}
              <dl className="mt-4 space-y-3 text-sm">
                <RazaPendingRow label="Alimentación" />
                <RazaPendingRow label="Cuidados" />
                <RazaPendingRow label="Salud" />
                <RazaPendingRow label="Temperamento" />
              </dl>
            </>
          ) : razaQ.isLoading ? (
            <p className="mt-3 text-sm text-slate-600">Cargando ficha…</p>
          ) : razaQ.data ? (
            <dl className="mt-4 space-y-3 text-sm">
              <RazaFilledRow label="Alimentación" text={razaQ.data.info.alimentacion} />
              <RazaFilledRow label="Cuidados" text={razaQ.data.info.cuidados} />
              <RazaFilledRow label="Salud" text={razaQ.data.info.salud} />
              <RazaFilledRow label="Temperamento" text={razaQ.data.info.temperamento} />
            </dl>
          ) : (
            <>
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
                Pendiente — no encontramos los datos guardados para esta raza.
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <RazaPendingRow label="Alimentación" />
                <RazaPendingRow label="Cuidados" />
                <RazaPendingRow label="Salud" />
                <RazaPendingRow label="Temperamento" />
              </dl>
            </>
          )}
        </div>
      ) : null}

      <div className="pc-card p-5">
        <h2 className="pc-h2">Vacunas</h2>
        <form
          className="mt-3 grid grid-cols-2 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addVaccineM.mutate();
          }}
        >
          <input className="pc-input col-span-2" value={vNombre} onChange={(e) => setVNombre(e.target.value)} placeholder="Nombre (ej: Antirrábica)" />
          <input className="pc-input" type="date" value={vFecha} onChange={(e) => setVFecha(e.target.value)} />
          <input className="pc-input" type="date" value={vProx} onChange={(e) => setVProx(e.target.value)} placeholder="Próximo vencimiento" />
          <button className="pc-btn-primary col-span-2" disabled={addVaccineM.isPending}>
            {addVaccineM.isPending ? "Guardando…" : "Agregar vacuna"}
          </button>
        </form>
        {vaccinesQ.data?.length ? (
          <div className="mt-3 space-y-2">
            {vaccinesQ.data.map((v) => (
              <div key={v.id} className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                <div className="text-sm font-extrabold text-slate-900">{v.nombre}</div>
                <div className="text-xs font-semibold text-slate-600">
                  {v.fecha}
                  {v.proximo_vencimiento ? ` · vence: ${v.proximo_vencimiento}` : ""}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-600">Sin vacunas registradas.</p>
        )}
      </div>

      <div className="pc-card p-5">
        <h2 className="pc-h2">Turnos veterinarios</h2>
        <form
          className="mt-3 grid grid-cols-2 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addApptM.mutate();
          }}
        >
          <input className="pc-input" type="datetime-local" value={aFecha} onChange={(e) => setAFecha(e.target.value)} />
          <input className="pc-input" value={aMotivo} onChange={(e) => setAMotivo(e.target.value)} placeholder="Motivo" />
          <button className="pc-btn-secondary col-span-2" disabled={addApptM.isPending}>
            {addApptM.isPending ? "Guardando…" : "Agregar turno"}
          </button>
        </form>
        {apptsQ.data?.length ? (
          <div className="mt-3 space-y-2">
            {apptsQ.data.map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                <div className="text-sm font-extrabold text-slate-900">{a.motivo}</div>
                <div className="text-xs font-semibold text-slate-600">{a.fecha}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-600">Sin turnos registrados.</p>
        )}
      </div>

      <div className="pc-card p-5">
        <h2 className="pc-h2">Medicamentos</h2>
        <form
          className="mt-3 grid grid-cols-2 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addMedM.mutate();
          }}
        >
          <input className="pc-input col-span-2" value={mNombre} onChange={(e) => setMNombre(e.target.value)} placeholder="Nombre (ej: Antiparasitario)" />
          <input className="pc-input" value={mDosis} onChange={(e) => setMDosis(e.target.value)} placeholder="Dosis" />
          <input className="pc-input" value={mFreq} onChange={(e) => setMFreq(e.target.value)} placeholder="Frecuencia" />
          <button className="pc-btn-primary col-span-2" disabled={addMedM.isPending}>
            {addMedM.isPending ? "Guardando…" : "Agregar medicamento"}
          </button>
        </form>
        {medsQ.data?.length ? (
          <div className="mt-3 space-y-2">
            {medsQ.data.map((m) => (
              <div key={m.id} className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                <div className="text-sm font-extrabold text-slate-900">{m.nombre}</div>
                <div className="text-xs font-semibold text-slate-600">
                  {[m.dosis, m.frecuencia].filter(Boolean).join(" · ") || "—"}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-600">Sin medicamentos registrados.</p>
        )}
      </div>

      <div className="pc-card p-5">
        <h2 className="pc-h2">Peso</h2>
        <form
          className="mt-3 grid grid-cols-2 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            upsertWeightM.mutate();
          }}
        >
          <input className="pc-input" type="date" value={wFecha} onChange={(e) => setWFecha(e.target.value)} />
          <input className="pc-input" inputMode="decimal" value={wKg} onChange={(e) => setWKg(e.target.value)} placeholder="kg (ej: 12.4)" />
          <button className="pc-btn-secondary col-span-2" disabled={upsertWeightM.isPending}>
            {upsertWeightM.isPending ? "Guardando…" : "Guardar peso"}
          </button>
        </form>

        {weightsQ.data?.length ? (
          <>
            <div className="mt-4 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={weightsQ.data.map((w) => ({
                    fecha: w.fecha,
                    label: format(new Date(w.fecha), "dd/MM"),
                    kg: w.peso_kg,
                  }))}
                  margin={{ left: 6, right: 10, top: 10, bottom: 0 }}
                >
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} width={36} />
                  <Tooltip />
                  <Line type="monotone" dataKey="kg" stroke="#0d9488" strokeWidth={3} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 space-y-2">
              {weightsQ.data
                .slice()
                .reverse()
                .slice(0, 6)
                .map((w) => (
                  <div key={w.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2">
                    <div className="text-xs font-semibold text-slate-600">{w.fecha}</div>
                    <div className="text-sm font-extrabold text-slate-900">{w.peso_kg} kg</div>
                  </div>
                ))}
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm text-slate-600">Sin pesos registrados.</p>
        )}
      </div>
    </div>
  );
}

function RazaPendingRow({ label }: { label: string }) {
  return (
    <div>
      <dt className="text-xs font-black text-slate-500">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap font-semibold italic text-amber-800">Pendiente</dd>
    </div>
  );
}

function RazaFilledRow({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <dt className="text-xs font-black text-slate-500">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-slate-700">{text}</dd>
    </div>
  );
}
