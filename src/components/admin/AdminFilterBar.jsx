import { FiSearch } from "react-icons/fi";
import { OPERATOR_TYPES } from "../../data/demoAdminData.js";

export default function AdminFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search…",
  operatorFilter,
  onOperatorChange,
  statusFilter,
  onStatusChange,
  statusOptions = [],
  extraAction,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <FiSearch
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-3.5 text-sm font-medium text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
          />
        </div>

        {onOperatorChange && (
          <select
            aria-label="Filter by operator type"
            value={operatorFilter}
            onChange={(e) => onOperatorChange(e.target.value)}
            className="min-h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          >
            <option value="All">All Operators (APSRTC &amp; Private)</option>
            {OPERATOR_TYPES.map((type) => (
              <option key={type} value={type}>
                {type} Operators
              </option>
            ))}
          </select>
        )}

        {onStatusChange && statusOptions.length > 0 && (
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="min-h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Statuses" : status}
              </option>
            ))}
          </select>
        )}
      </div>

      {extraAction && <div className="shrink-0">{extraAction}</div>}
    </div>
  );
}
