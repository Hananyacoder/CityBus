import { useState } from "react";
import { FiDownload } from "react-icons/fi";
import {
  AreaLineChart,
  ChartCard,
  CityUsageChart,
  GroupedBarChart,
} from "../../../components/superadmin/ui/Charts.jsx";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import { ANALYTICS_SERIES } from "../../../data/superAdminDemoData.js";

const RANGES = [
  { id: "7D", label: "Last 7 Days" },
  { id: "30D", label: "Last 30 Days" },
  { id: "6M", label: "Last 6 Months" },
];

export default function AnalyticsReportsSection({ cities, operators, onShowToast }) {
  const [range, setRange] = useState("7D");
  const currentSeries = ANALYTICS_SERIES[range];

  const handleDownloadSampleReport = () => {
    const csvRows = [
      ["City", "Code", "Status", "Estimated Daily Riders (Simulated)", "Assigned Operators"],
      ...cities.map((c) => [
        c.name,
        c.code,
        c.status,
        c.estimatedDailyRiders,
        operators.filter((op) => op.cityId === c.id).length,
      ]),
    ];
    const csvText = csvRows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `citybus-demo-analytics-${range.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast(`Exported simulated ${range} CSV summary report.`);
  };

  return (
    <div className="space-y-6">
      <DemoBanner
        title="Simulated Analytics & Reporting"
        message="Charts below illustrate passenger growth, bus activity, city-wise usage, and trip statistics using simulated demonstration datasets."
        action={
          <button
            type="button"
            onClick={handleDownloadSampleReport}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
          >
            <FiDownload size={14} aria-hidden="true" />
            Export Sample CSV
          </button>
        }
      />

      {/* Timeframe Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-sm">
        <div>
          <h2 className="text-sm font-extrabold text-ink">Analytics Time Horizon (Simulated)</h2>
          <p className="text-xs text-slate-500">Switch periods to inspect sample trends</p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          {RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                range === item.id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Required Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Passenger Growth */}
        <ChartCard
          title="Passenger Growth"
          subtitle={`Simulated passenger rides across ${range} horizon`}
          legend={[{ label: "Simulated Riders", color: "#1764c0" }]}
        >
          <AreaLineChart data={currentSeries.passengerGrowth} valueSuffix=" riders" />
        </ChartCard>

        {/* 2. Bus Activity */}
        <ChartCard
          title="Bus Activity"
          subtitle="Active vs idle simulated fleet utilization"
          legend={[
            { label: "Active Buses", color: "#1764c0" },
            { label: "Idle / Depot", color: "#93c5fd" },
          ]}
        >
          <GroupedBarChart
            data={currentSeries.busActivity}
            primaryKey="active"
            secondaryKey="idle"
            primaryColor="#1764c0"
            secondaryColor="#93c5fd"
          />
        </ChartCard>

        {/* 3. City-wise Usage */}
        <ChartCard
          title="City-Wise Usage"
          subtitle="Simulated ridership distribution across registered sample cities"
          badge="Dynamic Sample Cities"
        >
          <CityUsageChart cities={cities} />
        </ChartCard>

        {/* 4. Trip Statistics */}
        <ChartCard
          title="Trip Statistics"
          subtitle="Completed vs delayed simulated trips"
          legend={[
            { label: "Completed On-Time", color: "#2475db" },
            { label: "Delayed (Sim)", color: "#f59e0b" },
          ]}
        >
          <GroupedBarChart
            data={currentSeries.tripStats}
            primaryKey="completed"
            secondaryKey="delayed"
            primaryColor="#2475db"
            secondaryColor="#f59e0b"
          />
        </ChartCard>
      </div>
    </div>
  );
}
