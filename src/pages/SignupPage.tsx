import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { Logo } from "../components/Logo";
import { supabase } from "../lib/supabase";
import { useAuth } from "../app/auth/authContext";

export function SignupPage() {
  const { user, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (!isLoading && user) return <Navigate to="/app/dashboard" replace />;

  return (
    <div className="grid min-h-[100svh] place-items-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="pc-card p-5">
          <h1 className="pc-h1">Crear cuenta</h1>
          <p className="mt-1 text-sm text-slate-600">Empezá a registrar la salud de tus mascotas.</p>

          <form
            className="mt-4 space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setBusy(true);
              try {
                const { error: signUpError } = await supabase.auth.signUp({ email, password });
                if (signUpError) throw signUpError;
                navigate("/app/dashboard", { replace: true });
              } catch (err) {
                setError(err instanceof Error ? err.message : "No se pudo crear la cuenta");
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
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
              <p className="mt-1 text-xs font-semibold text-slate-500">Mínimo 8 caracteres.</p>
            </div>

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                {error}
              </div>
            ) : null}

            <button type="submit" className="pc-btn-primary w-full" disabled={busy}>
              {busy ? "Creando…" : "Crear cuenta"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-600">
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Ingresar
          </Link>
        </p>
      </div>
    </div>
  );
}

