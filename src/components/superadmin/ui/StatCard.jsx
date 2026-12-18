export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  badge,
  tone = "blue",
}) {
  const toneClasses = {
    blue: "bg-brand-50 text-brand-600",
    sky: "bg-sky-50 text-sky-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    indigo: "bg-indigo-50 text-indigo-600",
  };

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`grid h-11 w-11 place-items-center rounded-xl ${
            toneClasses[tone] || toneClasses.blue
          }`}
        >
          {Icon && <Icon size={20} aria-hidden="true" />}
        </span>
        {badge && (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
        {hint && <p className="mt-1.5 text-xs font-medium text-slate-500">{hint}</p>}
      </div>
    </article>
  );
}
