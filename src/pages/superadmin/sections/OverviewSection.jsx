import {
  FiActivity,
  FiArrowRight,
  FiBriefcase,
  FiMapPin,
  FiNavigation,
  FiTruck,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";
import { ANALYTICS_SERIES } from "../../../data/superAdminDemoData.js";
import { AreaLineChart, ChartCard, CityUsageChart } from "../../../components/superadmin/ui/Charts.jsx";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import StatCard from "../../../components/superadmin/ui/StatCard.jsx";
import StatusBadge from "../../../components/superadmin/ui/StatusBadge.jsx";

export default function OverviewSection({
  stats,
  cities,
  operators,
  trips,
  activityLogs,
  onNavigateSection,
}) {
  const cards = [
    {
      label: "Total Cities",
      value: stats.totalCities,
      hint: `${stats.activeCities} active sample cities`,
      icon: FiMapPin,
      badge: "Sample",
      tone: "blue",
    },
    {
      label: "Transport Operators",
      value: stats.totalOperators,
      hint: `${stats.activeOperators} active category units`,
      icon: FiBriefcase,
      badge: "Sample",
      tone: "indigo",
    },
    {
      label: "Total Buses",
      value: stats.totalBuses,
      hint: "Simulated fleet across operators",
      icon: FiTruck,
      badge: "Simulated",
      tone: "sky",
    },
    {
      label: "Total Drivers",
      value: stats.totalDrivers,
      hint: "Demo driver accounts",
      icon: FiUserCheck,
      badge: "Demo",
      tone: "blue",
    },
    {
      label: "Total Passengers",
      value: stats.totalPassengers,
      hint: "Demo passenger accounts",
      icon: FiUsers,
      badge: "Demo",
      tone: "emerald",
    },
    {
      label: "Active Trips",
      value: stats.activeTrips,
      hint: "Live simulated corridors",
      icon: FiNavigation,
      badge: "Simulated",
      tone: "amber",
    },
  ];

  return (
    <div className="space-y-6">
      <DemoBanner
        title="CityBus Super Admin Overview"
        message="You are viewing the platform-wide governance summary using clearly labelled sample cities (Kadapa & Rajampet), sample operator categories (APSRTC & Private Operator), and simulated telemetry."
      />

      {/* 6 Required KPI Summary Cards */}
      <section aria-label="Platform overview metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      {/* Quick Charts Row */}
      <section className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Weekly Passenger Growth (Simulated)"
          subtitle="7-day simulated rider volume across active sample cities"
          badge="Simulated Trend"
        >
          <AreaLineChart data={ANALYTICS_SERIES["7D"].passengerGrowth} valueSuffix=" riders" />
        </ChartCard>

        <ChartCard
          title="City-Wise Usage Comparison"
          subtitle="Estimated daily simulated ridership by registered sample city"
          badge="Sample Cities"
        >
          <CityUsageChart cities={cities} />
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => onNavigateSection("cities")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              Manage Cities <FiArrowRight size={13} />
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => onNavigateSection("analytics")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              Full Analytics &amp; Reports <FiArrowRight size={13} />
            </button>
          </div>
        </ChartCard>
      </section>

      {/* Quick Tables: Sample Operators & Recent Simulated Activity */}
      <section className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-ink">Transport Operators Snapshot</h2>
              <p className="text-xs font-medium text-slate-500">
                Sample APSRTC &amp; Private Operator category allocations
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection("operators")}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              View all <FiArrowRight size={13} />
            </button>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 pr-3">Operator</th>
                  <th className="pb-2.5 pr-3">Category</th>
                  <th className="pb-2.5 pr-3">City</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {operators.slice(0, 4).map((op) => (
                  <tr key={op.id}>
                    <td className="py-3 pr-3 font-bold text-ink">{op.name}</td>
                    <td className="py-3 pr-3">
                      <StatusBadge label={op.category} />
                    </td>
                    <td className="py-3 pr-3 text-slate-600">{op.cityName}</td>
                    <td className="py-3">
                      <StatusBadge label={op.status} dot />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-ink">Simulated Activity Feed</h2>
              <p className="text-xs font-medium text-slate-500">
                Recent demo platform events &amp; {trips.length} simulated trips
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection("monitoring")}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              Monitor <FiActivity size={13} />
            </button>
          </div>
          <ul className="mt-4 space-y-3">
            {activityLogs.slice(0, 4).map((log) => (
              <li key={log.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-700">{log.actor}</span>
                  <span className="text-[11px] font-medium text-slate-400">{log.timestamp}</span>
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-600">{log.action}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}
