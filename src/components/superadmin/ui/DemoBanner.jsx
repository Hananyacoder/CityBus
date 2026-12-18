import { FiInfo } from "react-icons/fi";

export default function DemoBanner({
  title = "Frontend Demo Mode",
  message = "All figures, operators, and telemetry below are simulated sample data. No AWS services or external database are connected.",
  tone = "blue",
  action,
}) {
  const styles =
    tone === "amber"
      ? "border-amber-200 bg-amber-50/90 text-amber-900"
      : "border-brand-100 bg-brand-50/80 text-brand-900";

  const iconStyles =
    tone === "amber" ? "bg-amber-100 text-amber-700" : "bg-brand-100 text-brand-600";

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border px-4 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between ${styles}`}
      role="note"
    >
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${iconStyles}`}>
          <FiInfo size={15} aria-hidden="true" />
        </span>
        <div>
          <span className="font-bold">{title}: </span>
          <span className="text-slate-700">{message}</span>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
