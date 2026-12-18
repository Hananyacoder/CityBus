import { useEffect, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import Badge from "../ui/Badge.jsx";
import BusStatusBadge from "./BusStatusBadge.jsx";

const DEFAULT_CENTER = [14.34, 78.96];

const STATUS_PIN_COLORS = {
  Active: { bg: "#059669", border: "#ecfdf5" },
  Delayed: { bg: "#d97706", border: "#fffbeb" },
  Stopped: { bg: "#0284c7", border: "#f0f9ff" },
  Offline: { bg: "#dc2626", border: "#fef2f2" },
};

function createBusMarkerIcon(busNumber, status, isSelected) {
  const palette = STATUS_PIN_COLORS[status] || { bg: "#475569", border: "#f8fafc" };
  const ring = isSelected
    ? "0 0 0 4px rgba(23, 100, 192, 0.35), 0 8px 18px rgba(19, 36, 58, 0.28)"
    : "0 4px 12px rgba(19, 36, 58, 0.22)";

  return L.divIcon({
    className: "citybus-leaflet-marker",
    html: `
      <div style="
        display:inline-flex;
        align-items:center;
        gap:6px;
        padding:5px 10px;
        border-radius:9999px;
        background:${isSelected ? "#13243a" : "#ffffff"};
        color:${isSelected ? "#ffffff" : "#13243a"};
        border:2px solid ${palette.bg};
        box-shadow:${ring};
        font-family:'DM Sans',Inter,sans-serif;
        font-size:12px;
        font-weight:800;
        white-space:nowrap;
        transform:translate(-50%, -50%);
      ">
        <span style="
          width:8px;
          height:8px;
          border-radius:9999px;
          background:${palette.bg};
          border:1px solid ${palette.border};
          flex-shrink:0;
        "></span>
        <span>${busNumber}</span>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -18],
  });
}

function MapController({ buses, selectedBus, selectedRoute, focusNonce }) {
  const map = useMap();

  // Keep Leaflet viewport aligned when container resizes across responsive breakpoints
  useEffect(() => {
    const container = map.getContainer();
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  // Fit map to visible buses or selected route when filters change
  useEffect(() => {
    if (selectedRoute && selectedRoute.stops?.length > 1) {
      const points = selectedRoute.stops.map((s) => s.coordinates);
      if (selectedBus?.coordinates) points.push(selectedBus.coordinates);
      map.fitBounds(points, { padding: [44, 44], maxZoom: 12 });
      return;
    }

    if (buses.length > 0) {
      const bounds = L.latLngBounds(buses.map((b) => b.coordinates));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }
  }, [map, buses.length, selectedRoute?.id]);

  // Center explicitly on the selected bus when requested
  useEffect(() => {
    if (!focusNonce || !selectedBus?.coordinates) return;
    map.flyTo(selectedBus.coordinates, Math.max(map.getZoom(), 11), {
      duration: 0.6,
    });
  }, [map, focusNonce, selectedBus]);

  return null;
}

export default function LiveBusMap({
  buses,
  routes,
  selectedBusId,
  onSelectBus,
  focusNonce = 0,
  connectionStatus = "simulated",
  heightClassName = "h-[380px] sm:h-[480px] lg:h-[580px]",
}) {
  const selectedBus = useMemo(
    () => buses.find((b) => b.id === selectedBusId) || buses[0] || null,
    [buses, selectedBusId]
  );

  const selectedRoute = useMemo(
    () =>
      selectedBus ? routes.find((r) => r.id === selectedBus.routeId) || null : null,
    [routes, selectedBus]
  );

  const routeCoordinates = useMemo(
    () => (selectedRoute ? selectedRoute.stops.map((s) => s.coordinates) : []),
    [selectedRoute]
  );

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card">
      {/* Top map status overlay bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-white px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber">Simulated GPS</Badge>
          <span className="text-xs font-bold text-slate-600">
            OpenStreetMap • {buses.length} bus marker{buses.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
          <span
            className={`h-2 w-2 rounded-full ${
              connectionStatus === "connected"
                ? "bg-emerald-500"
                : "bg-amber-500"
            }`}
          />
          <span>
            {connectionStatus === "connected"
              ? "Socket.IO Connected"
              : "Socket.IO Adapter Ready (Simulated Mode)"}
          </span>
        </div>
      </div>

      {/* Responsive Leaflet Map Container */}
      <div className={`relative z-0 w-full ${heightClassName}`}>
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={10}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapController
            buses={buses}
            selectedBus={selectedBus}
            selectedRoute={selectedRoute}
            focusNonce={focusNonce}
          />

          {/* Route polyline & stops for the selected bus */}
          {routeCoordinates.length > 1 && (
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#1764c0",
                weight: 4,
                opacity: 0.8,
                dashArray: "8 6",
              }}
            />
          )}

          {selectedRoute?.stops.map((stop, idx) => {
            const isCurrent = selectedBus?.currentStopIndex === idx;
            return (
              <CircleMarker
                key={stop.id}
                center={stop.coordinates}
                radius={isCurrent ? 7 : 5}
                pathOptions={{
                  color: "#ffffff",
                  weight: 2,
                  fillColor: isCurrent ? "#059669" : "#2475db",
                  fillOpacity: 1,
                }}
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  <span className="text-xs font-bold">
                    {idx + 1}. {stop.name} ({stop.scheduledTime})
                  </span>
                </Tooltip>
              </CircleMarker>
            );
          })}

          {/* Bus markers */}
          {buses.map((bus) => {
            const isSelected = selectedBus?.id === bus.id;
            return (
              <Marker
                key={bus.id}
                position={bus.coordinates}
                icon={createBusMarkerIcon(bus.busNumber, bus.status, isSelected)}
                eventHandlers={{
                  click: () => onSelectBus(bus.id),
                }}
              >
                <Popup>
                  <div className="min-w-[200px] space-y-1.5 font-sans">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm font-extrabold text-ink">
                        {bus.busNumber}
                      </strong>
                      <BusStatusBadge status={bus.status} />
                    </div>
                    <p className="text-xs font-semibold text-slate-600">
                      {bus.operator} ({bus.operatorType})
                    </p>
                    <p className="text-xs text-slate-700">
                      <strong>Route {bus.routeCode}:</strong> {bus.startingPoint} →{" "}
                      {bus.destination}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong>ETA:</strong> {bus.estimatedArrivalTime}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700">
                      Simulated GPS Coordinates
                    </p>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-4 py-2.5 text-xs text-slate-600 sm:px-5">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Active
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" /> Delayed
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-600" /> Stopped
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Offline
          </span>
        </div>
        <span className="text-[11px] font-semibold text-slate-400">
          Click any bus marker to inspect route &amp; stops
        </span>
      </div>
    </div>
  );
}
