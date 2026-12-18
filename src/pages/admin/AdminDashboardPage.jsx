import {
  FiActivity,
  FiArrowRight,
  FiCheckCircle,
  FiGitPullRequest,
  FiMap,
  FiNavigation,
  FiShield,
  FiTruck,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";

export default function AdminDashboardPage() {
  const { buses, drivers, routes, trips, routeRequests, stats } = useAdminPortal();

  const statCards = [
    { label: "Total Buses", value: stats.totalBuses, icon: FiTruck, tone: "bg-brand-50 text-brand-600", to: "/admin/buses" },
    { label: "Active Buses", value: stats.activeBuses, icon: FiCheckCircle, tone: "bg-emerald-50 text-emerald-700", to: "/admin/buses" },
    { label: "Registered Drivers", value: stats.registeredDrivers, icon: FiUsers, tone: "bg-sky-50 text-sky-700", to: "/admin/drivers" },
    { label: "Active Trips", value: stats.activeTrips, icon: FiActivity, tone: "bg-brand-50 text-brand-700", to: "/admin/trips" },
    { label: "Registered Passengers", value: stats.registeredPassengers.toLocaleString(), icon: FiUserCheck, tone: "bg-emerald-50 text-emerald-700", to: "/admin/reports" },
    { label: "Pending Route Requests", value: stats.pendingRouteRequests, icon: FiGitPullRequest, tone: "bg-amber-50 text-amber-700", to: "/admin/requests" },
  ];

  const apsrtcBuses = buses.filter((b) => b.operatorType === "APSRTC");
  const privateBuses = buses.filter((b) => b.operatorType === "Private");
  const pendingRequests = routeRequests.filter((r) => r.status === "Pending");

  return (
    <div className="space-y-6">
      {/* 6 Required Statistics */}
      <section aria-label="Transport admin statistics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map(({ label, value, icon: Icon, tone, to }) => (
            <Link
              key={label}
              to={to}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-200"
            >
              <div className="flex items-center gap-4">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone}`}>
                  <Icon size={21} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
                    {value}
                  </p>
                </div>
              </div>
              <FiArrowRight
                size={16}
                aria-hidden="true"
                className="text-slate-300 transition-colors group-hover:text-brand-600"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Operator Breakdown & Security/Preview Note */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Operator Fleet Split"
          subtitle="Unified management for APSRTC public depots and private local operators."
          badge={<Badge variant="amber">Sample Data</Badge>}
          headerAction={
            <Link to="/admin/buses" className="text-xs font-bold text-brand-600 hover:text-brand-700">
              Manage fleet
            </Link>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
              <div className="flex items-center justify-between">
                <Badge variant="brand">APSRTC</Badge>
                <span className="text-xs font-bold text-slate-500">Public Operator</span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">{apsrtcBuses.length} Buses</p>
              <p className="mt-1 text-xs text-slate-600">
                {apsrtcBuses.filter((b) => b.status === "Active").length} active •{" "}
                {drivers.filter((d) => d.operatorType === "APSRTC").length} drivers
              </p>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
              <div className="flex items-center justify-between">
                <Badge variant="sky">Private</Badge>
                <span className="text-xs font-bold text-slate-500">Private Operators</span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">{privateBuses.length} Buses</p>
              <p className="mt-1 text-xs text-slate-600">
                {privateBuses.filter((b) => b.status === "Active").length} active •{" "}
                {drivers.filter((d) => d.operatorType === "Private").length} drivers
              </p>
            </div>
          </div>
        </Card>

        <Card
          title="Quick Operations & Access Notice"
          subtitle="Jump to common workflows or review preview boundaries."
          badge={<Badge variant="slate">UI Preview</Badge>}
        >
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-5 text-slate-600">
            <FiShield size={17} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
            <p>
              <strong className="text-ink">Frontend Preview Only:</strong> Buttons and forms modify local in-memory sample data. Client-side controls are not security permissions and require backend authentication/authorization before production use.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Button to="/admin/buses" className="min-h-10 px-4 py-2 text-xs">
              <FiTruck size={14} aria-hidden="true" /> Manage Buses
            </Button>
            <Button to="/admin/routes" variant="secondary" className="min-h-10 px-4 py-2 text-xs">
              <FiMap size={14} aria-hidden="true" /> Manage Routes
            </Button>
            <Button to="/admin/tracking" variant="secondary" className="min-h-10 px-4 py-2 text-xs">
              <FiNavigation size={14} aria-hidden="true" /> Live Tracking
            </Button>
          </div>
        </Card>
      </div>

      {/* Active Trips Snapshot & Pending Route Requests */}
      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card
          title="Live Trip Monitoring Snapshot"
          subtitle="Recent sample trips across APSRTC and private corridors."
          headerAction={
            <Link to="/admin/trips" className="text-xs font-bold text-brand-600 hover:text-brand-700">
              View all trips
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-3">Trip / Bus</th>
                  <th className="pb-3 pr-3">Operator</th>
                  <th className="pb-3 pr-3">Route</th>
                  <th className="pb-3 pr-3">Next Stop</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trips.slice(0, 5).map((trip) => {
                  const bus = buses.find((b) => b.id === trip.busId);
                  const route = routes.find((r) => r.id === trip.routeId);
                  return (
                    <tr key={trip.id} className="text-xs sm:text-sm">
                      <td className="py-3 pr-3">
                        <p className="font-extrabold text-ink">{bus?.busNumber || "Unassigned"}</p>
                        <p className="text-[11px] text-slate-400">{trip.tripCode}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <Badge variant={bus?.operatorType === "APSRTC" ? "brand" : "sky"}>
                          {bus?.operatorType || "Demo"}
                        </Badge>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-slate-700">
                        {route ? `${route.code} (${route.origin.split(" ")[0]} → ${route.destination.split(" ")[0]})` : "—"}
                      </td>
                      <td className="py-3 pr-3 text-slate-600">{trip.nextStop}</td>
                      <td className="py-3">
                        <Badge
                          variant={
                            trip.status === "Delayed"
                              ? "amber"
                              : trip.status === "Completed"
                                ? "slate"
                                : "emerald"
                          }
                          dot
                        >
                          {trip.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="Pending Route Change Requests"
          subtitle="Requests awaiting sample administrative review."
          badge={<Badge variant="amber">{pendingRequests.length} Pending</Badge>}
          headerAction={
            <Link to="/admin/requests" className="text-xs font-bold text-brand-600 hover:text-brand-700">
              Review all
            </Link>
          }
        >
          <ul className="space-y-3">
            {pendingRequests.slice(0, 4).map((req) => (
              <li
                key={req.id}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={req.operatorType === "APSRTC" ? "brand" : "sky"}>
                      {req.operatorType}
                    </Badge>
                    <span className="text-xs font-bold text-slate-500">{req.routeCode}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {req.submittedAt}
                  </span>
                </div>
                <p className="mt-2 text-sm font-extrabold text-ink">{req.title}</p>
                <p className="mt-1 text-xs text-slate-500">{req.operatorName}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
