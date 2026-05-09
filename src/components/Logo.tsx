export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="grid h-9 w-9 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-tealish-500 text-white shadow-soft">
        <span className="text-sm font-black">PC</span>
      </div>
      <div className="leading-tight">
        <div className="text-sm font-extrabold tracking-tight text-slate-900">PetCare</div>
        <div className="text-xs font-semibold text-slate-500">Salud y recordatorios</div>
      </div>
    </div>
  );
}

