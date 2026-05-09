export function FullscreenSpinner() {
  return (
    <div className="grid min-h-[100svh] place-items-center bg-slate-50">
      <div className="pc-card w-full max-w-md p-5">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />
          <div className="text-sm font-semibold text-slate-700">Cargando…</div>
        </div>
      </div>
    </div>
  );
}

