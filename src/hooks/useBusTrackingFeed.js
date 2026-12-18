import { useCallback, useEffect, useRef, useState } from "react";
import {
  SIMULATED_BUSES,
  SIMULATED_ROUTES,
} from "../data/simulatedBusTrackingData.js";
import {
  advanceSimulatedBusPosition,
  createBusTrackingTransport,
} from "../services/busTrackingSocket.js";

export function useBusTrackingFeed({
  initialMode = "simulated",
  socketFactory = null,
  simulationIntervalMs = 3500,
} = {}) {
  const [buses, setBuses] = useState(SIMULATED_BUSES);
  const [routes] = useState(SIMULATED_ROUTES);
  const [isSimulating, setIsSimulating] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState(
    initialMode === "socketio" ? "connecting" : "simulated"
  );
  const [lastPacketAt, setLastPacketAt] = useState("Simulated dataset ready");

  const transportRef = useRef(null);

  const applyLocationUpdate = useCallback((payload) => {
    if (!payload?.busId) return;
    setBuses((prev) =>
      prev.map((bus) =>
        bus.id === payload.busId
          ? {
              ...bus,
              coordinates: payload.coordinates ?? bus.coordinates,
              speedKmh: payload.speedKmh ?? bus.speedKmh,
              currentStopIndex: payload.currentStopIndex ?? bus.currentStopIndex,
              segmentProgress: payload.segmentProgress ?? bus.segmentProgress,
              estimatedArrivalTime:
                payload.estimatedArrivalTime ?? bus.estimatedArrivalTime,
              status: payload.status ?? bus.status,
              lastUpdated: payload.lastUpdated ?? bus.lastUpdated,
              isSimulated:
                typeof payload.isSimulated === "boolean"
                  ? payload.isSimulated
                  : bus.isSimulated,
            }
          : bus
      )
    );
    setLastPacketAt(payload.lastUpdated || "Updated");
  }, []);

  const applyStatusChange = useCallback((payload) => {
    if (!payload?.busId || !payload?.status) return;
    setBuses((prev) =>
      prev.map((bus) =>
        bus.id === payload.busId ? { ...bus, status: payload.status } : bus
      )
    );
  }, []);

  useEffect(() => {
    const transport = createBusTrackingTransport({
      mode: initialMode,
      socketFactory,
      onLocationUpdate: applyLocationUpdate,
      onStatusChange: applyStatusChange,
      onConnectionChange: setConnectionStatus,
    });
    transportRef.current = transport;

    return () => {
      transport.disconnect();
      transportRef.current = null;
    };
  }, [initialMode, socketFactory, applyLocationUpdate, applyStatusChange]);

  const stepSimulationOnce = useCallback(() => {
    setBuses((prev) =>
      prev.map((bus) => {
        const route = routes.find((r) => r.id === bus.routeId);
        const update = advanceSimulatedBusPosition(bus, route);
        return update ? { ...bus, ...update } : bus;
      })
    );
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setLastPacketAt(`Simulated tick • ${nowLabel}`);
  }, [routes]);

  useEffect(() => {
    if (initialMode !== "simulated" || !isSimulating) return;
    const timer = window.setInterval(stepSimulationOnce, simulationIntervalMs);
    return () => window.clearInterval(timer);
  }, [initialMode, isSimulating, simulationIntervalMs, stepSimulationOnce]);

  const subscribeToFilters = useCallback((filters) => {
    transportRef.current?.subscribe?.(filters);
  }, []);

  return {
    buses,
    routes,
    connectionStatus,
    transportMode: initialMode,
    isSimulating,
    setIsSimulating,
    stepSimulationOnce,
    subscribeToFilters,
    lastPacketAt,
    applyLocationUpdate,
  };
}
