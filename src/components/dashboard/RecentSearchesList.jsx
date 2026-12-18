import { FiClock, FiSearch, FiX } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Card from "../ui/Card.jsx";
import EmptyState from "../ui/EmptyState.jsx";

const SEARCH_TYPE_LABELS = {
  all: "All Fields",
  busNumber: "Bus Number",
  startingLocation: "Starting Location",
  destination: "Destination",
  route: "Route",
  busStop: "Bus Stop",
};

export default function RecentSearchesList({
  searches,
  onApplySearch,
  onRemoveSearch,
  onClearAll,
}) {
  return (
    <Card
      title="Recent Searches"
      subtitle="Re-run your recent sample route and stop lookups."
      badge={<Badge variant="amber">Demo</Badge>}
      headerAction={
        searches.length > 0 &&
        onClearAll && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-bold text-slate-500 transition-colors hover:text-red-600"
          >
            Clear all
          </button>
        )
      }
    >
      {searches.length === 0 ? (
        <EmptyState
          icon={FiClock}
          title="No recent searches"
          description="Use the search panel above to look up a bus number, stop, or route."
          className="py-7"
        />
      ) : (
        <ul className="space-y-2.5">
          {searches.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition-colors hover:border-brand-200 hover:bg-brand-50/40"
            >
              <button
                type="button"
                onClick={() => onApplySearch(item)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-brand-600 shadow-sm">
                  <FiSearch size={15} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">
                    {item.label}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-brand-700">
                      {SEARCH_TYPE_LABELS[item.searchBy] || "Search"}
                    </span>
                    <span>•</span>
                    <span>{item.searchedAt}</span>
                  </div>
                </div>
              </button>

              {onRemoveSearch && (
                <button
                  type="button"
                  onClick={() => onRemoveSearch(item.id)}
                  aria-label={`Remove recent search ${item.label}`}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-ink"
                >
                  <FiX size={15} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
