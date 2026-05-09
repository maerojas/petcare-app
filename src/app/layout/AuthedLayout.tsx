import { Outlet, NavLink, useNavigate } from "react-router-dom";

import { supabase } from "../../lib/supabase";
import { Logo } from "../../components/Logo";

function TabLink({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "flex flex-col items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold",
          isActive ? "bg-brand-50 text-brand-800" : "text-slate-600 hover:bg-slate-100",
        ].join(" ")
      }
    >
      {label}
    </NavLink>
  );
}

export function AuthedLayout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[100svh] bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="pc-container pb-3 pt-4">
          <div className="flex items-center justify-between">
            <Logo />
            <button
              type="button"
              className="pc-btn-ghost"
              onClick={async () => {
                await supabase.auth.signOut();
                navigate("/login", { replace: true });
              }}
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="pc-container pt-4">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2 px-4 py-2">
          <TabLink to="/app/dashboard" label="Dashboard" />
          <TabLink to="/app/pets" label="Mascotas" />
          <TabLink to="/app/razas" label="Razas" />
        </div>
      </nav>
    </div>
  );
}

