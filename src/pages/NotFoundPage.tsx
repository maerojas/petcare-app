import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="pc-container">
      <div className="pc-card p-5">
        <h1 className="pc-h1">Página no encontrada</h1>
        <p className="mt-2 text-sm text-slate-600">La ruta no existe.</p>
        <Link to="/app/dashboard" className="pc-btn-primary mt-4 inline-flex">
          Ir al dashboard
        </Link>
      </div>
    </div>
  );
}

