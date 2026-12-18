import { FiFilter, FiRotateCcw } from "react-icons/fi";
import { BUS_STATUSES } from "../../data/simulatedBusTrackingData.js";

const selectClasses =
  "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm";

export default function TrackingFilters({
  cities = [],
  operators = [],
  routes = [],
  filters,
  onChangeFilters,
  onReset,
  resultCount = 0,
}) {
  function updateField(field, value) {
    onChangeFilters({ ...filters, [field]: value });
  }

  const hasActiveFilters =
    filters.city !== "All" ||
    filters.operator !== "All" ||
    filters.routeId !== "All" ||
    filters.status !== "All";

  return (
    <section
      aria-label="Bus tracking filters"
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-5"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600">
            <FiFilter size={15} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-ink">Filter Tracked Buses</h2>
            <p className="text-xs text-slate-500">
              Showing {resultCount} simulated bus{resultCount === 1 ? "" : "es"}
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-ink"
          >
            <FiRotateCcw size={13} aria-hidden="true" />
            Reset Filters
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-city" className="mb-1 block text-xs font-bold text-slate-600">
            City
          </label>
          <select
            id="filter-city"
            value={filters.city}
            onChange={(e) => updateField("city", e.target.value)}
            className={selectClasses}
          >
            <option value="All">All Cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-operator" className="mb-1 block text-xs font-bold text-slate-600">
            Operator
          </label>
          <select
            id="filter-operator"
            value={filters.operator}
            onChange={(e) => updateField("operator", e.target.value)}
            className={selectClasses}
          >
            <option value="All">All Operators (APSRTC &amp; Private)</option>
            <option value="APSRTC">All APSRTC</option>
            <option value="Private">All Private Operators</option>
            {operators.map((op) => (
              <option key={op.name} value={op.name}>
                {op.name} ({op.type})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-route" className="mb-1 block text-xs font-bold text-slate-600">
            Route
          </label>
          <select
            id="filter-route"
            value={filters.routeId}
            onChange={(e) => updateField("routeId", e.target.value)}
            className={selectClasses}
          >
            <option value="All">All Routes</option>
            {routes.map((route) => (
              <option key={route.id} value={route.id}>
                {route.code} — {route.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-status" className="mb-1 block text-xs font-bold text-slate-600">
            Bus Status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) => updateField("status", e.target.value)}
            className={selectClasses}
          >
            <option value="All">All Statuses</option>
            {BUS_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
