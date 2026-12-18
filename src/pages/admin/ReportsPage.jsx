import { FiBarChart2, FiDownload } from "react-icons/fi";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";

export default function ReportsPage() {
  const { buses, drivers, routes, trips, stats } = useAdminPortal();

  const apsrtcBuses = buses.filter((b) => b.operatorType === "APSRTC").length;
  const privateBuses = buses.filter((b) => b.operatorType === "Private").length;
  const onTimeTrips = trips.filter((t) => t.status === "On Time" || t.status === "Completed").length;
  const onTimeRate = trips.length > 0 ? Math.round((onTimeTrips / trips.length) * 100) : 0;

  function handleDownloadSampleCsv() {
    const headers = ["BusNumber", "Registration", "OperatorType", "OperatorName", "Status", "Capacity"];
    const rows = buses.map((b) => [
      b.busNumber,
      b.registrationNumber,
      b.operatorType,
      `"${b.operatorName}"`,
      b.status,
      b.capacity,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "citybus-sample-fleet-report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const operatorBreakdown = [
    {
      label: "APSRTC Public Depots",
      type: "APSRTC",
      busesCount: apsrtcBuses,
      driversCount: drivers.filter((d) => d.operatorType === "APSRTC").length,
      routesCount: routes.filter((r) => r.operatorType === "APSRTC").length,
    },
    {
      label: "Private Local Operators",
      type: "Private",
      busesCount: privateBuses,
      driversCount: drivers.filter((d) => d.operatorType === "Private").length,
      routesCount: routes.filter((r) => r.operatorType === "Private").length,
    },
  ];

  return (
    <div className="space-y-6">
      <Card
        title="Operational Summary Report"
        subtitle="Sample transit KPIs derived from local fleet, trip, and operator records."
        badge={<Badge variant="amber">Sample Analytics</Badge>}
        headerAction={
          <Button variant="secondary" onClick={handleDownloadSampleCsv} className="min-h-10 px-4 py-2 text-xs">
            <FiDownload size={14} aria-hidden="true" />
            Export Sample CSV
          </Button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-bold text-slate-500">Fleet Availability</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">
              {stats.totalBuses > 0 ? Math.round((stats.activeBuses / stats.totalBuses) * 100) : 0}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.activeBuses} of {stats.totalBuses} buses active
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-bold text-slate-500">Sample On-Time Rate</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{onTimeRate}%</p>
            <p className="mt-1 text-xs text-slate-500">
              {onTimeTrips} of {trips.length} sample trips on schedule
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-bold text-slate-500">Active Corridors</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">
              {routes.filter((r) => r.status === "Active").length}
            </p>
            <p className="mt-1 text-xs text-slate-500">Across {routes.length} total routes</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-bold text-slate-500">Registered Passengers</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">
              {stats.registeredPassengers.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">Sample community accounts</p>
          </div>
        </div>
      </Card>

      <Card
        title="APSRTC vs Private Operator Comparison"
        subtitle="Sample distribution of buses, drivers, and routes by operator category."
        badge={<FiBarChart2 className="text-brand-600" aria-hidden="true" />}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {operatorBreakdown.map((group) => {
            const share =
              stats.totalBuses > 0 ? Math.round((group.busesCount / stats.totalBuses) * 100) : 0;

            return (
              <div
                key={group.type}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-ink">{group.label}</h3>
                  <Badge variant={group.type === "APSRTC" ? "brand" : "sky"}>
                    {share}% Fleet Share
                  </Badge>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      group.type === "APSRTC" ? "bg-brand-600" : "bg-sky-500"
                    }`}
                    style={{ width: `${share}%` }}
                  />
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] font-bold text-slate-400">Buses</dt>
                    <dd className="mt-0.5 text-lg font-extrabold text-ink">{group.busesCount}</dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] font-bold text-slate-400">Drivers</dt>
                    <dd className="mt-0.5 text-lg font-extrabold text-ink">{group.driversCount}</dd>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <dt className="text-[11px] font-bold text-slate-400">Routes</dt>
                    <dd className="mt-0.5 text-lg font-extrabold text-ink">{group.routesCount}</dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
