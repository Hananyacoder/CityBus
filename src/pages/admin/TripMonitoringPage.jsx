import { useMemo, useState } from "react";
import { FiActivity, FiUsers } from "react-icons/fi";
import AdminFilterBar from "../../components/admin/AdminFilterBar.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Card from "../../components/ui/Card.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";

function tripStatusVariant(status) {
  if (status === "On Time" || status === "Boarding") return "emerald";
  if (status === "Delayed") return "amber";
  return "slate";
}

export default function TripMonitoringPage() {
  const { trips, buses, drivers, routes, updateTripStatus } = useAdminPortal();
  const [search, setSearch] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredTrips = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trips.filter((trip) => {
      const bus = buses.find((b) => b.id === trip.busId);
      const driver = drivers.find((d) => d.id === trip.driverId);
      const route = routes.find((r) => r.id === trip.routeId);

      if (operatorFilter !== "All" && bus?.operatorType !== operatorFilter) return false;
      if (statusFilter !== "All" && trip.status !== statusFilter) return false;
      if (!q) return true;

      return (
        trip.tripCode.toLowerCase().includes(q) ||
        (bus?.busNumber || "").toLowerCase().includes(q) ||
        (driver?.name || "").toLowerCase().includes(q) ||
        (route?.code || "").toLowerCase().includes(q) ||
        trip.nextStop.toLowerCase().includes(q)
      );
    });
  }, [trips, buses, drivers, routes, search, operatorFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search trip code, bus number, driver, route, or stop…"
        operatorFilter={operatorFilter}
        onOperatorChange={setOperatorFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={["All", "On Time", "Boarding", "Delayed", "Completed"]}
      />

      <Card
        title="Trip Monitoring"
        subtitle="Track scheduled, boarding, active, and delayed sample trips across operators."
        badge={<Badge variant="brand">{filteredTrips.length} Trips</Badge>}
      >
        {filteredTrips.length === 0 ? (
          <EmptyState
            icon={FiActivity}
            title="No trips match your filters"
            description="Clear your filters to inspect all sample trips."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-3">Trip / Departure</th>
                  <th className="pb-3 pr-3">Bus &amp; Operator</th>
                  <th className="pb-3 pr-3">Driver</th>
                  <th className="pb-3 pr-3">Route</th>
                  <th className="pb-3 pr-3">Next Stop / ETA</th>
                  <th className="pb-3 pr-3">Passengers</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 text-right">Preview Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTrips.map((trip) => {
                  const bus = buses.find((b) => b.id === trip.busId);
                  const driver = drivers.find((d) => d.id === trip.driverId);
                  const route = routes.find((r) => r.id === trip.routeId);

                  return (
                    <tr key={trip.id} className="align-middle">
                      <td className="py-3.5 pr-3">
                        <p className="font-extrabold text-ink">{trip.tripCode}</p>
                        <p className="text-xs text-slate-500">{trip.departureTime}</p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-ink">{bus?.busNumber || "—"}</span>
                          {bus && (
                            <Badge variant={bus.operatorType === "APSRTC" ? "brand" : "sky"}>
                              {bus.operatorType}
                            </Badge>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">{bus?.operatorName}</p>
                      </td>
                      <td className="py-3.5 pr-3 text-xs font-semibold text-slate-700">
                        {driver?.name || "Unassigned"}
                      </td>
                      <td className="py-3.5 pr-3 text-xs font-semibold text-slate-700">
                        {route ? `${route.code} — ${route.name}` : "—"}
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="text-xs font-bold text-ink">{trip.nextStop}</p>
                        <p className="text-[11px] text-slate-500">{trip.eta}</p>
                      </td>
                      <td className="py-3.5 pr-3 text-xs font-bold text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <FiUsers size={13} className="text-brand-600" aria-hidden="true" />
                          {trip.passengerCount}
                        </span>
                      </td>
                      <td className="py-3.5 pr-3">
                        <Badge variant={tripStatusVariant(trip.status)} dot>
                          {trip.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 text-right">
                        <select
                          aria-label={`Change sample status for ${trip.tripCode}`}
                          value={trip.status}
                          onChange={(e) => updateTripStatus(trip.id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-ink outline-none focus:border-brand-500"
                        >
                          <option value="On Time">On Time</option>
                          <option value="Boarding">Boarding</option>
                          <option value="Delayed">Delayed</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
