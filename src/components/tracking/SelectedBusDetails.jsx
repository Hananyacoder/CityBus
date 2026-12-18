import {
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiCrosshair,
  FiMapPin,
  FiTruck,
} from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import Card from "../ui/Card.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import BusStatusBadge from "./BusStatusBadge.jsx";

export default function SelectedBusDetails({ bus, route, onFocusOnMap }) {
  if (!bus) {
    return (
      <Card title="Selected Bus Details">
        <EmptyState
          icon={FiTruck}
          title="No bus selected"
          description="Select a bus from the map or fleet list to inspect its route stops and simulated arrival time."
        />
      </Card>
    );
  }

  const stops = route?.stops || [];

  return (
    <Card
      title={`Bus ${bus.busNumber}`}
      subtitle={`${bus.operator} • ${bus.registrationNumber}`}
      badge={
        <div className="flex flex-wrap items-center gap-2">
          <BusStatusBadge status={bus.status} />
          <Badge variant="amber">Simulated GPS</Badge>
        </div>
      }
      headerAction={
        onFocusOnMap && (
          <Button
            variant="secondary"
            onClick={onFocusOnMap}
            className="min-h-9 px-3 py-1.5 text-xs"
          >
            <FiCrosshair size={14} aria-hidden="true" />
            Center Map
          </Button>
        )
      }
    >
      <div className="space-y-4">
        {/* Starting point -> Destination */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-400">
            <span>STARTING POINT</span>
            <Badge variant={bus.operatorType === "APSRTC" ? "brand" : "sky"}>
              {bus.operatorType} • {bus.routeCode}
            </Badge>
            <span>DESTINATION</span>
          </div>

          <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <p className="text-sm font-extrabold text-ink">{bus.startingPoint}</p>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-brand-600 shadow-sm">
              <FiArrowRight size={14} aria-hidden="true" />
            </span>
            <p className="text-right text-sm font-extrabold text-ink">
              {bus.destination}
            </p>
          </div>
        </div>

        {/* ETA & Telemetry summary */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-white p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <FiClock size={12} className="text-brand-600" aria-hidden="true" />
              Estimated Arrival Time
            </p>
            <p className="mt-1 text-sm font-extrabold text-ink">
              {bus.estimatedArrivalTime}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Simulated Telemetry
            </p>
            <p className="mt-1 text-sm font-extrabold text-ink">
              {bus.speedKmh} km/h • {bus.city}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">{bus.lastUpdated}</p>
          </div>
        </div>

        {/* Route Stops */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Route Stops ({stops.length})
            </h3>
            <span className="text-[11px] font-semibold text-slate-500">
              {bus.routeName}
            </span>
          </div>

          {stops.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">No route stops available.</p>
          ) : (
            <ol className="mt-3 space-y-2">
              {stops.map((stop, idx) => {
                const isPassed = idx < bus.currentStopIndex;
                const isCurrent = idx === bus.currentStopIndex;

                return (
                  <li
                    key={stop.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                      isCurrent
                        ? "border-brand-200 bg-brand-50/70"
                        : "border-slate-100 bg-slate-50/70"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                          isCurrent
                            ? "bg-brand-600 text-white"
                            : isPassed
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {isPassed ? (
                          <FiCheckCircle size={13} aria-hidden="true" />
                        ) : (
                          <FiMapPin size={12} aria-hidden="true" />
                        )}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-ink sm:text-sm">
                          {stop.name}
                        </p>
                        {isCurrent && (
                          <p className="text-[10px] font-bold text-brand-700">
                            Nearest simulated stop
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      {stop.scheduledTime}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </Card>
  );
}
