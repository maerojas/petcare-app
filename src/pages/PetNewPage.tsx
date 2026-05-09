import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../app/auth/authContext";
import { createPet } from "../features/pets/petsApi";

type PetType = "perro" | "gato";

export function PetNewPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [type, setType] = useState<PetType>("perro");
  const [breed, setBreed] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => name.trim().length > 0 && breed.trim().length > 0, [name, breed]);

  const createPetM = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("No auth");
      return await createPet({
        user_id: user.id,
        nombre: name.trim(),
        tipo: type,
        raza_nombre: breed.trim(),
        raza_id: null,
        nacimiento: birthdate ? birthdate : null,
      });
    },
    onSuccess: async (pet) => {
      await qc.invalidateQueries({ queryKey: ["pets"] });
      navigate(`/app/pets/${pet.id}`, { replace: true });
    },
  });

  return (
    <div className="space-y-4">
      <div className="pc-card p-5">
        <h1 className="pc-h1">Agregar mascota</h1>
        <p className="mt-1 text-sm text-slate-600">Nombre, tipo, raza y fecha de nacimiento.</p>
      </div>

      <div className="pc-card p-5">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            createPetM.mutate(undefined, {
              onError: (err) => setError(err instanceof Error ? err.message : "No se pudo guardar"),
            });
          }}
        >
          <div>
            <label className="pc-label" htmlFor="name">
              Nombre
            </label>
            <input
              id="name"
              className="pc-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Milo"
              required
            />
          </div>

          <div>
            <label className="pc-label" htmlFor="type">
              Tipo
            </label>
            <select id="type" className="pc-input" value={type} onChange={(e) => setType(e.target.value as PetType)}>
              <option value="perro">Perro</option>
              <option value="gato">Gato</option>
            </select>
          </div>

          <div>
            <label className="pc-label" htmlFor="breed">
              Raza
            </label>
            <input
              id="breed"
              className="pc-input"
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
              placeholder="Caniche"
              required
            />
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Solo guardamos el nombre que ingresás. La integración con ficha de raza la agregaremos después.
            </p>
          </div>

          <div>
            <label className="pc-label" htmlFor="birthdate">
              Fecha de nacimiento
            </label>
            <input
              id="birthdate"
              type="date"
              className="pc-input"
              value={birthdate}
              onChange={(e) => setBirthdate(e.target.value)}
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              {error}
            </div>
          ) : null}

          <div className="flex gap-2 pt-2">
            <button type="button" className="pc-btn-ghost w-full" onClick={() => navigate(-1)}>
              Cancelar
            </button>
            <button type="submit" className="pc-btn-primary w-full" disabled={!canSubmit || createPetM.isPending}>
              {createPetM.isPending ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

