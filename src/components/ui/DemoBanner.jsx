import { FiInfo } from "react-icons/fi";
import Badge from "./Badge.jsx";

export default function DemoBanner({
  badge = "Demo Data",
  label = "Sample demonstration preview",
  description,
  compact = false,
  className = "",
}) {
  if (compact) {
    return (
      <div
        role="note"
        className={`flex flex-wrap items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2 text-xs font-medium text-amber-900 ${className}`}
      >
        <Badge variant="amber">{badge}</Badge>
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div
      role="note"
      className={`flex flex-col gap-2 rounded-2xl border border-amber-200/90 bg-amber-50/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-800">
          <FiInfo size={16} aria-hidden="true" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="amber">{badge}</Badge>
            <p className="text-sm font-bold text-amber-950">{label}</p>
          </div>
          {description && (
            <p className="mt-1 text-xs leading-5 text-amber-900/85">
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
