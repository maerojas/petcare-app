import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { listPets } from "../features/pets/petsApi";

export function PetsPage() {
  const petsQ = useQuery({ queryKey: ["pets"], queryFn: listPets });

  return (
    <div className="space-y-4">
      <div className="pc-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="pc-h1">Mascotas</h1>
            <p className="mt-1 text-sm text-slate-600">Agregá perros y gatos y llevá su historial.</p>
          </div>
          <Link to="/app/pets/new" className="pc-btn-primary whitespace-nowrap">
            + Agregar
          </Link>
        </div>
      </div>

      <div className="pc-card p-5">
        {petsQ.isLoading ? (
          <p className="text-sm text-slate-600">Cargando…</p>
        ) : petsQ.isError ? (
          <p className="text-sm font-semibold text-red-700">No se pudieron cargar tus mascotas.</p>
        ) : (petsQ.data ?? []).length === 0 ? (
          <p className="text-sm text-slate-600">Todavía no cargaste mascotas.</p>
        ) : (
          <div className="space-y-2">
            {(petsQ.data ?? []).map((p) => (
              <Link
                key={p.id}
                to={`/app/pets/${p.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-3 hover:bg-slate-50"
              >
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{p.nombre}</div>
                  <div className="text-xs font-semibold text-slate-600">
                    {p.tipo} · {p.raza_nombre}
                  </div>
                </div>
                <div className="text-sm font-black text-slate-400">›</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

