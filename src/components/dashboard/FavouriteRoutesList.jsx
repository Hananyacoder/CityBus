import { FiArrowRight, FiClock, FiHeart, FiSearch, FiTrash2 } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Card from "../ui/Card.jsx";
import EmptyState from "../ui/EmptyState.jsx";

export default function FavouriteRoutesList({
  routes,
  onSelectRoute,
  onRemoveRoute,
  compact = false,
}) {
  return (
    <Card
      title="Favourite Routes"
      subtitle="Quickly re-check your saved demo corridors."
      badge={
        <div className="flex items-center gap-2">
          <Badge variant="brand">{routes.length}</Badge>
          <Badge variant="amber">Demo</Badge>
        </div>
      }
    >
      {routes.length === 0 ? (
        <EmptyState
          icon={FiHeart}
          title="No favourite routes saved"
          description="Click the heart icon on any bus card to pin a sample route here."
          className="py-7"
        />
      ) : (
        <ul className={compact ? "space-y-2.5" : "grid gap-3 md:grid-cols-2"}>
          {routes.map((route) => (
            <li
              key={route.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-colors hover:border-brand-200 hover:bg-brand-50/30"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="brand">{route.routeCode}</Badge>
                    <span className="text-xs font-bold text-slate-500">
                      Bus {route.busNumber}
                    </span>
                  </div>
                  <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-ink">
                    <span className="truncate">{route.startingPoint}</span>
                    <FiArrowRight
                      size={13}
                      className="shrink-0 text-brand-600"
                      aria-hidden="true"
                    />
                    <span className="truncate">{route.destination}</span>
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {route.routeName}
                  </p>
                </div>

                {onRemoveRoute && (
                  <button
                    type="button"
                    onClick={() => onRemoveRoute(route.routeCode)}
                    aria-label={`Remove ${route.routeCode} from favourite routes`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    <FiTrash2 size={14} />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <FiClock size={12} className="text-brand-600" aria-hidden="true" />
                  Next: {route.nextDeparture} ({route.frequency})
                </span>
                <button
                  type="button"
                  onClick={() => onSelectRoute(route)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
                >
                  <FiSearch size={12} aria-hidden="true" />
                  Search
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
