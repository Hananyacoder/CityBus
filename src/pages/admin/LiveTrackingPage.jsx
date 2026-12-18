import { useMemo, useState } from "react";
import { FiCheckCircle, FiClock, FiMapPin, FiNavigation, FiRefreshCw, FiTruck } from "react-icons/fi";
import AdminFilterBar from "../../components/admin/AdminFilterBar.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";

export default function LiveTrackingPage() {
  const { buses, routes, stops, drivers, tracking, simulateTrackingPing } = useAdminPortal();
  const [search, setSearch] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("All");
  const [selectedBusId, setSelectedBusId] = useState(buses[0]?.id || "");

  const trackableBuses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buses.filter((bus) => {
      if (bus.status === "Inactive") return false;
      if (operatorFilter !== "All" && bus.operatorType !== operatorFilter) return false;
      if (!q) return true;
      return (
        bus.busNumber.toLowerCase().includes(q) ||
        bus.operatorName.toLowerCase().includes(q)
      );
    });
  }, [buses, search, operatorFilter]);

  const activeBus =
    trackableBuses.find((b) => b.id === selectedBusId) || trackableBuses[0] || null;
  const activeRoute = activeBus
    ? routes.find((r) => r.id === activeBus.routeId)
    : null;
  const activeDriver = activeBus
    ? drivers.find((d) => d.id === activeBus.driverId)
    : null;
  const activeTelemetry = activeBus
    ? tracking.find((t) => t.busId === activeBus.id) || {
        currentStopIndex: 0,
        speedKmh: 42,
        gpsSignal: "Simulated",
        lastUpdated: "Sample Snapshot",
        etaNextStop: "10 mins",
      }
    : null;

  const routeStops = useMemo(() => {
    if (!activeRoute) return [];
    return activeRoute.stopIds
      .map((id) => stops.find((s) => s.id === id))
      .filter(Boolean);
  }, [activeRoute, stops]);

  return (
    <div className="space-y-6">
      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search active bus number or operator…"
        operatorFilter={operatorFilter}
        onOperatorChange={setOperatorFilter}
      />

      {trackableBuses.length === 0 ? (
        <Card>
          <EmptyState
            icon={FiNavigation}
            title="No active buses available to track"
            description="Adjust your filters or activate a bus in Bus Management."
          />
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.45fr] lg:items-start">
          <Card
            title="Simulated Fleet Feed"
            subtitle="Select a bus to inspect its demo stop progress."
            badge={<Badge variant="amber">Simulated</Badge>}
          >
            <ul className="space-y-2.5">
              {trackableBuses.map((bus) => {
                const route = routes.find((r) => r.id === bus.routeId);
                const telem = tracking.find((t) => t.busId === bus.id);
                const isSelected = activeBus?.id === bus.id;

                return (
                  <li key={bus.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedBusId(bus.id)}
                      className={`w-full rounded-2xl border p-3.5 text-left transition-colors ${
                        isSelected
                          ? "border-brand-500 bg-brand-50/70"
                          : "border-slate-200/80 bg-slate-50/60 hover:border-brand-200 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-ink">{bus.busNumber}</span>
                          <Badge variant={bus.operatorType === "APSRTC" ? "brand" : "sky"}>
                            {bus.operatorType}
                          </Badge>
                        </div>
                        <span className="text-xs font-bold text-emerald-700">
                          {telem ? `${telem.speedKmh} km/h` : "Demo"}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-600">
                        {route ? `${route.code} • ${route.name}` : bus.operatorName}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          {activeBus && activeTelemetry && (
            <Card
              title={`Bus ${activeBus.busNumber} — Telemetry Preview`}
              subtitle={`${activeBus.operatorName} • ${activeBus.registrationNumber}`}
              badge={<Badge variant="amber">Sample GPS Preview</Badge>}
              headerAction={
                <Button
                  onClick={() => simulateTrackingPing(activeBus.id)}
                  className="min-h-10 px-4 py-2 text-xs"
                >
                  <FiRefreshCw size={14} aria-hidden="true" />
                  Simulate Next Stop
                </Button>
              }
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Driver</p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {activeDriver?.name || "Unassigned"}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Simulated Speed</p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {activeTelemetry.speedKmh} km/h ({activeTelemetry.etaNextStop})
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Last Ping</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-sm font-extrabold text-ink">
                    <FiClock size={13} className="text-brand-600" aria-hidden="true" />
                    {activeTelemetry.lastUpdated}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Corridor Progress — {activeRoute?.code || "Unassigned"}
                </h3>
                {routeStops.length === 0 ? (
                  <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                    No stops configured for this route yet.
                  </p>
                ) : (
                  <ol className="mt-3 space-y-2.5">
                    {routeStops.map((stop, idx) => {
                      const isPassed = idx < activeTelemetry.currentStopIndex;
                      const isCurrent = idx === activeTelemetry.currentStopIndex;

                      return (
                        <li
                          key={stop.id}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                            isCurrent
                              ? "border-brand-300 bg-brand-50/80"
                              : "border-slate-100 bg-slate-50/70"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                                isCurrent
                                  ? "bg-brand-600 text-white"
                                  : isPassed
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {isPassed ? (
                                <FiCheckCircle size={14} aria-hidden="true" />
                              ) : isCurrent ? (
                                <FiTruck size={13} aria-hidden="true" />
                              ) : (
                                <FiMapPin size={13} aria-hidden="true" />
                              )}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-ink">{stop.name}</p>
                              <p className="text-[11px] text-slate-500">{stop.area}</p>
                            </div>
                          </div>
                          {isCurrent && (
                            <Badge variant="brand" dot>
                              Current Demo Stop
                            </Badge>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
