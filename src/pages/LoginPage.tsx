import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { Logo } from "../components/Logo";
import { supabase } from "../lib/supabase";
import { useAuth } from "../app/auth/authContext";

export function LoginPage() {
  const { user, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/app/dashboard";

  if (!isLoading && user) return <Navigate to={redirectTo} replace />;

  return (
    <div className="grid min-h-[100svh] place-items-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="pc-card p-5">
          <h1 className="pc-h1">Ingresar</h1>
          <p className="mt-1 text-sm text-slate-600">Entrá para ver tu dashboard y tus recordatorios.</p>

          <form
            className="mt-4 space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setBusy(true);
              try {
                const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
                if (signInError) throw signInError;
                navigate(redirectTo, { replace: true });
              } catch (err) {
                setError(err instanceof Error ? err.message : "No se pudo iniciar sesión");
              } finally {
                setBusy(false);
              }
            }}
          >
            <div>
              <label className="pc-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="pc-input"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vos@ejemplo.com"
                required
              />
            </div>

            <div>
              <label className="pc-label" htmlFor="password">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                className="pc-input"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                {error}
              </div>
            ) : null}

            <button type="submit" className="pc-btn-primary w-full" disabled={busy}>
              {busy ? "Ingresando…" : "Ingresar"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-600">
          ¿No tenés cuenta?{" "}
          <Link to="/signup" className="font-semibold text-brand-700 hover:underline">
            Crear cuenta
          </Link>
        </p>
      </div>
    </div>
  );
}

