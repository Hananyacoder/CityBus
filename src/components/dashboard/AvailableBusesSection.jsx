import { FiTruck } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Card from "../ui/Card.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import BusCard from "./BusCard.jsx";

const STATUS_FILTERS = ["All", "On Time", "Boarding", "Delayed", "Scheduled"];

export default function AvailableBusesSection({
  buses,
  statusFilter,
  onChangeStatusFilter,
  favouriteRouteCodes,
  onToggleFavourite,
  onTrackBus,
  onResetFilters,
}) {
  return (
    <Card
      title="Available Buses"
      subtitle="Sample buses matching your selected route, stop, or search criteria."
      badge={
        <div className="flex items-center gap-2">
          <Badge variant="brand">{buses.length} Found</Badge>
          <Badge variant="amber">Demo Data</Badge>
        </div>
      }
      headerAction={
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by trip status">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onChangeStatusFilter(status)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-ink text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      }
    >
      {buses.length === 0 ? (
        <EmptyState
          icon={FiTruck}
          title="No matching demo buses found"
          description="Try clearing a filter or searching for another bus number (such as CB-104), location (Kadapa, Rajampet), or stop."
          actionLabel="Reset search & filters"
          onAction={onResetFilters}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {buses.map((bus) => (
            <BusCard
              key={bus.id}
              bus={bus}
              isFavourite={favouriteRouteCodes.has(bus.routeCode)}
              onToggleFavourite={onToggleFavourite}
              onTrackBus={onTrackBus}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
