import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { getOrCreateRaza } from "../features/razas/razasApi";

export function RazaExplorerPage() {
  const [q, setQ] = useState("");
  const [especie, setEspecie] = useState<"perro" | "gato">("perro");

  const m = useMutation({
    mutationFn: async () => {
      if (!q.trim()) throw new Error("Ingresá una raza");
      return await getOrCreateRaza(especie, q);
    },
  });

  return (
    <div className="space-y-4">
      <div className="pc-card p-5">
        <h1 className="pc-h1">Razas inteligentes</h1>
        <p className="mt-1 text-sm text-slate-600">
          Buscá una raza. Si no existe en Supabase, se generará y se guardará.
        </p>
      </div>

      <div className="pc-card p-5">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            m.mutate();
          }}
        >
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-1">
              <label className="pc-label" htmlFor="especie">
                Especie
              </label>
              <select
                id="especie"
                className="pc-input"
                value={especie}
                onChange={(e) => setEspecie(e.target.value as "perro" | "gato")}
              >
                <option value="perro">Perro</option>
                <option value="gato">Gato</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="pc-label" htmlFor="q">
                Raza
              </label>
              <input
                id="q"
                className="pc-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ej: Ovejero Alemán"
              />
            </div>
          </div>

          <button type="submit" className="pc-btn-secondary w-full" disabled={m.isPending}>
            {m.isPending ? "Buscando…" : "Buscar / Generar"}
          </button>

          {m.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              {m.error instanceof Error ? m.error.message : "Error"}
            </div>
          ) : null}

          {m.data ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-extrabold text-slate-900">{m.data.raza.nombre}</div>
                <div className="rounded-full bg-white px-2 py-1 text-xs font-black text-slate-600">
                  {m.data.source === "cache" ? "Cache" : "Claude"}
                </div>
              </div>
              <div className="mt-3 space-y-2 text-sm text-slate-700">
                <div>
                  <div className="text-xs font-black text-slate-500">Alimentación</div>
                  <div className="whitespace-pre-wrap">{m.data.raza.info.alimentacion}</div>
                </div>
                <div>
                  <div className="text-xs font-black text-slate-500">Cuidados</div>
                  <div className="whitespace-pre-wrap">{m.data.raza.info.cuidados}</div>
                </div>
                <div>
                  <div className="text-xs font-black text-slate-500">Salud</div>
                  <div className="whitespace-pre-wrap">{m.data.raza.info.salud}</div>
                </div>
                <div>
                  <div className="text-xs font-black text-slate-500">Temperamento</div>
                  <div className="whitespace-pre-wrap">{m.data.raza.info.temperamento}</div>
                </div>
              </div>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}

