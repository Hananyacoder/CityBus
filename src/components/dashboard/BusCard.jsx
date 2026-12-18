import {
  FiArrowRight,
  FiClock,
  FiHeart,
  FiMapPin,
  FiNavigation,
  FiTruck,
} from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";

function getStatusVariant(status) {
  const normalized = status.toLowerCase();
  if (normalized.includes("on time") || normalized.includes("boarding")) {
    return "emerald";
  }
  if (normalized.includes("delay")) {
    return "amber";
  }
  if (normalized.includes("cancel")) {
    return "red";
  }
  if (normalized.includes("scheduled")) {
    return "sky";
  }
  return "slate";
}

export default function BusCard({
  bus,
  isFavourite = false,
  onToggleFavourite,
  onTrackBus,
}) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card transition-shadow hover:shadow-lg">
      <div>
        {/* Header: Bus number, route badge, trip status, favourite */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <FiTruck size={20} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-extrabold tracking-tight text-ink">
                  {bus.busNumber}
                </h3>
                <Badge variant="brand">{bus.routeCode}</Badge>
              </div>
              <p className="text-xs font-semibold text-slate-500">
                {bus.operator}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={getStatusVariant(bus.tripStatus)} dot>
              {bus.tripStatus}
            </Badge>
            {onToggleFavourite && (
              <button
                type="button"
                onClick={() => onToggleFavourite(bus)}
                aria-label={
                  isFavourite
                    ? `Remove route ${bus.routeCode} from favourites`
                    : `Save route ${bus.routeCode} to favourites`
                }
                aria-pressed={isFavourite}
                className={`grid h-9 w-9 place-items-center rounded-xl border transition-colors ${
                  isFavourite
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:text-rose-500"
                }`}
              >
                <FiHeart
                  size={16}
                  className={isFavourite ? "fill-current" : ""}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>

        {/* Route Origin -> Destination */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Starting Point
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-ink" title={bus.startingPoint}>
                {bus.startingPoint}
              </p>
            </div>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-brand-600 shadow-sm">
              <FiArrowRight size={14} aria-hidden="true" />
            </span>
            <div className="min-w-0 text-right">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Destination
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-ink" title={bus.destination}>
                {bus.destination}
              </p>
            </div>
          </div>

          <p className="mt-2.5 flex items-center gap-1.5 border-t border-slate-200/70 pt-2 text-xs text-slate-500">
            <FiMapPin size={12} className="shrink-0 text-brand-600" aria-hidden="true" />
            <span className="truncate">{bus.routeName}</span>
          </p>
        </div>

        {/* Timing & Stops summary */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
            <FiClock size={13} className="text-brand-600" aria-hidden="true" />
            Departs {bus.departureTime} • {bus.eta}
          </span>
          <span className="text-[11px] font-semibold text-slate-400">
            {bus.stops.length} demo stops
          </span>
        </div>
      </div>

      {/* Footer action */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="text-[11px] font-semibold text-slate-400">
          Sample Demo Schedule
        </span>
        <Button
          onClick={() => onTrackBus(bus)}
          className="min-h-10 px-4 py-2 text-xs sm:text-sm"
        >
          <FiNavigation size={15} aria-hidden="true" />
          Track Bus
        </Button>
      </div>
    </article>
  );
}
