const VARIANT_STYLES = {
  Active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Operational: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "On Time": "border-emerald-200 bg-emerald-50 text-emerald-700",
  Success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Inactive: "border-slate-200 bg-slate-100 text-slate-600",
  "Degraded (Sim)": "border-amber-200 bg-amber-50 text-amber-800",
  Delayed: "border-amber-200 bg-amber-50 text-amber-800",
  Warning: "border-amber-200 bg-amber-50 text-amber-800",
  Critical: "border-red-200 bg-red-50 text-red-700",
  "Super Admin": "border-brand-200 bg-brand-50 text-brand-700",
  "Transport Admin": "border-indigo-200 bg-indigo-50 text-indigo-700",
  Driver: "border-sky-200 bg-sky-50 text-sky-700",
  Passenger: "border-slate-200 bg-slate-100 text-slate-700",
  APSRTC: "border-brand-200 bg-brand-50 text-brand-700",
  "Private Operator": "border-sky-200 bg-sky-50 text-sky-700",
  Info: "border-brand-200 bg-brand-50 text-brand-700",
  Sample: "border-amber-200 bg-amber-50 text-amber-800",
};

export default function StatusBadge({ label, dot = false, className = "" }) {
  const style = VARIANT_STYLES[label] || "border-slate-200 bg-slate-100 text-slate-700";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${style} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {label}
    </span>
  );
}
