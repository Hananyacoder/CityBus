import { useEffect, useMemo, useState } from "react";
import { FiNavigation, FiPause, FiPlay, FiRefreshCw } from "react-icons/fi";
import CloudAwsStatusPanel from "../components/tracking/CloudAwsStatusPanel.jsx";
import LiveBusMap from "../components/tracking/LiveBusMap.jsx";
import SelectedBusDetails from "../components/tracking/SelectedBusDetails.jsx";
import TrackedBusList from "../components/tracking/TrackedBusList.jsx";
import TrackingFilters from "../components/tracking/TrackingFilters.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import DemoBanner from "../components/ui/DemoBanner.jsx";
import {
  SIMULATED_CITIES,
  SIMULATED_OPERATORS,
  SIMULATED_TRACKING_NOTICE,
} from "../data/simulatedBusTrackingData.js";
import { useBusTrackingFeed } from "../hooks/useBusTrackingFeed.js";

const INITIAL_FILTERS = {
  city: "All",
  operator: "All",
  routeId: "All",
  status: "All",
};

export default function LiveBusTracking() {
  const {
    buses,
    routes,
    connectionStatus,
    isSimulating,
    setIsSimulating,
    stepSimulationOnce,
    subscribeToFilters,
    lastPacketAt,
  } = useBusTrackingFeed({ initialMode: "simulated" });

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [selectedBusId, setSelectedBusId] = useState(buses[0]?.id || "");
  const [focusNonce, setFocusNonce] = useState(0);

  const filteredBuses = useMemo(() => {
    return buses.filter((bus) => {
      if (filters.city !== "All" && bus.city !== filters.city) return false;
      if (filters.operator === "APSRTC" && bus.operatorType !== "APSRTC") return false;
      if (filters.operator === "Private" && bus.operatorType !== "Private") return false;
      if (
        filters.operator !== "All" &&
        filters.operator !== "APSRTC" &&
        filters.operator !== "Private" &&
        bus.operator !== filters.operator
      ) {
        return false;
      }
      if (filters.routeId !== "All" && bus.routeId !== filters.routeId) return false;
      if (filters.status !== "All" && bus.status !== filters.status) return false;
      return true;
    });
  }, [buses, filters]);

  // Keep selected bus valid when filters change
  useEffect(() => {
    if (filteredBuses.length === 0) {
      setSelectedBusId("");
      return;
    }
    const stillVisible = filteredBuses.some((b) => b.id === selectedBusId);
    if (!stillVisible) {
      setSelectedBusId(filteredBuses[0].id);
    }
  }, [filteredBuses, selectedBusId]);

  // Notify Socket.IO transport adapter when filters change (future room subscription hook)
  useEffect(() => {
    subscribeToFilters(filters);
  }, [filters, subscribeToFilters]);

  const selectedBus = useMemo(
    () => filteredBuses.find((b) => b.id === selectedBusId) || null,
    [filteredBuses, selectedBusId]
  );

  const selectedRoute = useMemo(
    () =>
      selectedBus ? routes.find((r) => r.id === selectedBus.routeId) || null : null,
    [routes, selectedBus]
  );

  function handleSelectBus(busId) {
    setSelectedBusId(busId);
    setFocusNonce((n) => n + 1);
  }

  return (
    <div className="bg-[#f5f8fc] py-6 sm:py-8">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Page Header + Simulation Controls */}
        <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card lg:flex-row lg:items-center lg:justify-between lg:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand" dot>
                <FiNavigation size={11} aria-hidden="true" />
                Live Bus Tracking UI
              </Badge>
              <Badge variant="amber">Simulated GPS Data</Badge>
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              CityBus Live Tracking Map
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Interactive OpenStreetMap demonstration using simulated coordinates ({lastPacketAt}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant={isSimulating ? "secondary" : "primary"}
              onClick={() => setIsSimulating((prev) => !prev)}
              className="min-h-10 px-4 py-2 text-xs"
            >
              {isSimulating ? (
                <>
                  <FiPause size={14} aria-hidden="true" />
                  Pause Simulation
                </>
              ) : (
                <>
                  <FiPlay size={14} aria-hidden="true" />
                  Resume Simulation
                </>
              )}
            </Button>

            <Button
              variant="secondary"
              onClick={stepSimulationOnce}
              className="min-h-10 px-4 py-2 text-xs"
            >
              <FiRefreshCw size={14} aria-hidden="true" />
              Step Simulated Tick
            </Button>
          </div>
        </div>

        <DemoBanner
          badge={SIMULATED_TRACKING_NOTICE.badge}
          label={SIMULATED_TRACKING_NOTICE.label}
          description={SIMULATED_TRACKING_NOTICE.description}
        />

        <TrackingFilters
          cities={SIMULATED_CITIES}
          operators={SIMULATED_OPERATORS}
          routes={routes}
          filters={filters}
          onChangeFilters={setFilters}
          onReset={() => setFilters(INITIAL_FILTERS)}
          resultCount={filteredBuses.length}
        />

        {/* Responsive Map + Selected Bus Details + Tracked Bus List */}
        <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr] xl:items-start">
          <div className="space-y-6">
            <LiveBusMap
              buses={filteredBuses}
              routes={routes}
              selectedBusId={selectedBus?.id || ""}
              onSelectBus={handleSelectBus}
              focusNonce={focusNonce}
              connectionStatus={connectionStatus}
            />

            <SelectedBusDetails
              bus={selectedBus}
              route={selectedRoute}
              onFocusOnMap={() => setFocusNonce((n) => n + 1)}
            />
          </div>

          <div className="space-y-6">
            <TrackedBusList
              buses={filteredBuses}
              selectedBusId={selectedBus?.id || ""}
              onSelectBus={handleSelectBus}
              onResetFilters={() => setFilters(INITIAL_FILTERS)}
            />

            <CloudAwsStatusPanel selectedBus={selectedBus} />
          </div>
        </div>
      </div>
    </div>
  );
}
