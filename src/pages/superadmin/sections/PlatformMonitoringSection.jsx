import { useMemo, useState } from "react";
import { FiActivity, FiCheckCircle, FiNavigation, FiRefreshCw, FiServer } from "react-icons/fi";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import StatusBadge from "../../../components/superadmin/ui/StatusBadge.jsx";
import TableToolbar from "../../../components/superadmin/ui/TableToolbar.jsx";

export default function PlatformMonitoringSection({
  services,
  trips,
  activityLogs,
  onRefreshTelemetry,
}) {
  const [search, setSearch] = useState("");
  const [tripStatusFilter, setTripStatusFilter] = useState("ALL");

  const filteredTrips = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trips.filter((t) => {
      const matchStatus = tripStatusFilter === "ALL" || t.status === tripStatusFilter;
      const matchQuery =
        !q ||
        t.routeName.toLowerCase().includes(q) ||
        t.routeCode.toLowerCase().includes(q) ||
        t.busCode.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [trips, search, tripStatusFilter]);

  return (
    <div className="space-y-6">
      <DemoBanner
        tone="amber"
        title="Simulated Telemetry & Platform Status"
        message="All service health metrics, GPS pings, and active trips displayed here are frontend simulations only. No AWS infrastructure or live bus hardware is connected."
        action={
          <button
            type="button"
            onClick={onRefreshTelemetry}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
          >
            <FiRefreshCw size={14} aria-hidden="true" />
            Simulate Refresh
          </button>
        }
      />

      {/* Simulated Platform Status Cards */}
      <section aria-label="Simulated platform services">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-ink">Platform Service Health (Simulated)</h2>
          <span className="text-xs font-semibold text-slate-500">Demo cloud nodes</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((svc) => (
            <article
              key={svc.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <FiServer size={16} aria-hidden="true" />
                </span>
                <StatusBadge label={svc.status} dot />
              </div>
              <h3 className="mt-3 text-sm font-extrabold text-ink">{svc.name}</h3>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                <span className="text-slate-500">
                  Uptime: <strong className="text-ink">{svc.uptime}</strong>
                </span>
                <span className="font-mono font-bold text-brand-700">{svc.latency}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Active Trips (Simulated) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-ink">Active Trips (Simulated)</h2>
            <p className="text-xs font-medium text-slate-500">
              Sample corridor trips across Kadapa and Rajampet
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <FiNavigation size={12} aria-hidden="true" />
            {trips.length} Simulated Active Trips
          </span>
        </div>

        <TableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search route code, bus code, or city..."
          filters={[
            {
              id: "trip-status-filter",
              label: "Filter by trip status",
              value: tripStatusFilter,
              onChange: setTripStatusFilter,
              options: [
                { value: "ALL", label: "All Trip Statuses" },
                { value: "On Time", label: "On Time" },
                { value: "Delayed", label: "Delayed" },
              ],
            },
          ]}
        />

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Trip / Route (Sample)</th>
                  <th className="px-5 py-3.5">Bus &amp; Operator</th>
                  <th className="px-5 py-3.5">City</th>
                  <th className="px-5 py-3.5">Simulated Progress</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Last Ping</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTrips.map((trip) => (
                  <tr key={trip.id} className="hover:bg-brand-50/30">
                    <td className="px-5 py-4">
                      <p className="font-extrabold text-ink">{trip.routeName}</p>
                      <p className="font-mono text-xs text-slate-400">
                        {trip.id} · {trip.routeCode}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-800">{trip.busCode}</p>
                      <p className="text-xs text-slate-500">{trip.operatorName}</p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-ink">{trip.city}</td>
                    <td className="px-5 py-4">
                      <div className="w-36">
                        <div className="flex justify-between text-xs font-bold text-slate-600">
                          <span>{trip.progress}%</span>
                          <span>{trip.passengersOnboard} pax (sim)</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-brand-600 transition-all duration-300"
                            style={{ width: `${trip.progress}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge label={trip.status} dot />
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-slate-500">{trip.lastPing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* System Activity Log */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FiActivity className="text-brand-600" size={18} aria-hidden="true" />
            <h2 className="text-base font-extrabold text-ink">Sample System Activity Log</h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
            <FiCheckCircle size={13} aria-hidden="true" /> Live Demo Session Events
          </span>
        </div>

        <ul className="mt-4 divide-y divide-slate-100">
          {activityLogs.map((log) => (
            <li key={log.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <StatusBadge label={log.severity} />
                <div>
                  <p className="text-sm font-semibold text-ink">{log.action}</p>
                  <p className="text-xs text-slate-400">Source: {log.actor}</p>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-400">{log.timestamp}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
