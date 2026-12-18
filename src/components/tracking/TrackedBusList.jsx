import { FiArrowRight, FiClock, FiTruck } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Card from "../ui/Card.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import BusStatusBadge from "./BusStatusBadge.jsx";

export default function TrackedBusList({
  buses,
  selectedBusId,
  onSelectBus,
  onResetFilters,
}) {
  return (
    <Card
      title="Tracked Buses"
      subtitle="Select a bus to highlight its simulated route and details."
      badge={<Badge variant="brand">{buses.length}</Badge>}
    >
      {buses.length === 0 ? (
        <EmptyState
          icon={FiTruck}
          title="No buses match these filters"
          description="Try selecting All Cities, All Operators, or All Routes to view simulated buses."
          actionLabel="Reset filters"
          onAction={onResetFilters}
          className="py-7"
        />
      ) : (
        <ul className="space-y-2.5">
          {buses.map((bus) => {
            const isSelected = bus.id === selectedBusId;
            return (
              <li key={bus.id}>
                <button
                  type="button"
                  onClick={() => onSelectBus(bus.id)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? "border-brand-500 bg-brand-50/70 shadow-sm"
                      : "border-slate-200/80 bg-slate-50/60 hover:border-brand-200 hover:bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-ink">
                        {bus.busNumber}
                      </span>
                      <Badge variant={bus.operatorType === "APSRTC" ? "brand" : "sky"}>
                        {bus.operatorType}
                      </Badge>
                    </div>
                    <BusStatusBadge status={bus.status} />
                  </div>

                  <p className="mt-1 text-xs font-semibold text-slate-600">
                    {bus.operator}
                  </p>

                  <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink">
                    <span>{bus.startingPoint}</span>
                    <FiArrowRight
                      size={12}
                      className="text-brand-600"
                      aria-hidden="true"
                    />
                    <span>{bus.destination}</span>
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <FiClock size={11} className="text-brand-600" aria-hidden="true" />
                      {bus.estimatedArrivalTime}
                    </span>
                    <span className="font-bold text-brand-700">{bus.routeCode}</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
