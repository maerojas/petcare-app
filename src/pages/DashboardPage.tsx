import { useAuth } from "../app/auth/authContext";

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-4">
      <div className="pc-card p-5">
        <h1 className="pc-h1">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Próximamente: recordatorios de vacunas, turnos y medicamentos.
        </p>
        <div className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
          Sesión: {user?.email}
        </div>
      </div>
    </div>
  );
}

