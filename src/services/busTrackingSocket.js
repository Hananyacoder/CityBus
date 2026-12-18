// Transport adapter prepared for future Socket.IO integration.
// In "simulated" mode, it emits telemetry updates matching the expected Socket.IO payload shape
// without opening any network connection or pretending simulated data is live GPS.

export const TRACKING_SOCKET_EVENTS = {
  BUS_LOCATION_UPDATE: "bus:location_update",
  BUS_STATUS_CHANGE: "bus:status_change",
  SUBSCRIBE_FILTERS: "tracking:subscribe",
  UNSUBSCRIBE_FILTERS: "tracking:unsubscribe",
};

/**
 * Expected Socket.IO payload shape for `bus:location_update`:
 * {
 *   busId: string,
 *   coordinates: [number, number],
 *   speedKmh: number,
 *   currentStopIndex: number,
 *   segmentProgress?: number,
 *   estimatedArrivalTime?: string,
 *   status?: "Active" | "Delayed" | "Stopped" | "Offline",
 *   lastUpdated: string,
 *   isSimulated: boolean
 * }
 */

export function interpolateCoordinates(start, end, progress) {
  const t = Math.max(0, Math.min(1, progress));
  return [
    Number((start[0] + (end[0] - start[0]) * t).toFixed(5)),
    Number((start[1] + (end[1] - start[1]) * t).toFixed(5)),
  ];
}

export function advanceSimulatedBusPosition(bus, route) {
  if (!route || !route.stops || route.stops.length < 2) return null;
  if (bus.status === "Offline" || bus.status === "Stopped") return null;

  const stopCount = route.stops.length;
  const step = bus.status === "Delayed" ? 0.14 : 0.22;
  let nextStopIndex = bus.currentStopIndex ?? 0;
  let nextProgress = (bus.segmentProgress ?? 0) + step;

  if (nextProgress >= 1) {
    nextProgress = 0;
    nextStopIndex = (nextStopIndex + 1) % (stopCount - 1);
  }

  const fromStop = route.stops[nextStopIndex];
  const toStop = route.stops[Math.min(nextStopIndex + 1, stopCount - 1)];
  const nextCoords = interpolateCoordinates(
    fromStop.coordinates,
    toStop.coordinates,
    nextProgress
  );

  const minsToNext = Math.max(2, Math.round((1 - nextProgress) * 14));
  const nowLabel = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return {
    busId: bus.id,
    coordinates: nextCoords,
    currentStopIndex: nextStopIndex,
    segmentProgress: Number(nextProgress.toFixed(2)),
    speedKmh: bus.status === "Delayed" ? 29 : 51,
    estimatedArrivalTime:
      bus.status === "Delayed"
        ? `Delayed +8m (~${minsToNext} mins to ${toStop.name})`
        : `~${minsToNext} mins to ${toStop.name}`,
    lastUpdated: `Simulated tick • ${nowLabel}`,
    isSimulated: true,
  };
}

export function createBusTrackingTransport({
  mode = "simulated",
  socketFactory = null,
  onLocationUpdate,
  onStatusChange,
  onConnectionChange,
}) {
  if (mode === "socketio" && typeof socketFactory === "function") {
    const socket = socketFactory();
    onConnectionChange?.("connecting");

    socket.on?.("connect", () => onConnectionChange?.("connected"));
    socket.on?.("disconnect", () => onConnectionChange?.("disconnected"));
    socket.on?.(TRACKING_SOCKET_EVENTS.BUS_LOCATION_UPDATE, (payload) => {
      onLocationUpdate?.(payload);
    });
    socket.on?.(TRACKING_SOCKET_EVENTS.BUS_STATUS_CHANGE, (payload) => {
      onStatusChange?.(payload);
    });

    return {
      mode: "socketio",
      subscribe(filters) {
        socket.emit?.(TRACKING_SOCKET_EVENTS.SUBSCRIBE_FILTERS, filters);
      },
      disconnect() {
        socket.off?.(TRACKING_SOCKET_EVENTS.BUS_LOCATION_UPDATE);
        socket.off?.(TRACKING_SOCKET_EVENTS.BUS_STATUS_CHANGE);
        socket.disconnect?.();
        onConnectionChange?.("disconnected");
      },
    };
  }

  onConnectionChange?.("simulated");
  return {
    mode: "simulated",
    subscribe() {
      // Placeholder hook for future Socket.IO room subscriptions (city/operator/route).
    },
    disconnect() {
      onConnectionChange?.("simulated");
    },
  };
}
