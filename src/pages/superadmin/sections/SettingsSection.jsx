import { useState } from "react";
import { FiRefreshCw, FiSave, FiShield } from "react-icons/fi";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import StatusBadge from "../../../components/superadmin/ui/StatusBadge.jsx";
import { RBAC_POLICY_MATRIX } from "../../../data/superAdminDemoData.js";

export default function SettingsSection({ settings, onSaveSettings, onResetDemoData }) {
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.platformName.trim()) nextErrors.platformName = "Platform name is required.";
    if (Number(form.gpsIntervalSeconds) < 2 || Number(form.gpsIntervalSeconds) > 60) {
      nextErrors.gpsIntervalSeconds = "Enter an interval between 2 and 60 seconds.";
    }
    if (Number(form.delayThresholdMinutes) < 1 || Number(form.delayThresholdMinutes) > 60) {
      nextErrors.delayThresholdMinutes = "Enter a delay threshold between 1 and 60 minutes.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSaveSettings({
      ...form,
      gpsIntervalSeconds: Number(form.gpsIntervalSeconds),
      delayThresholdMinutes: Number(form.delayThresholdMinutes),
    });
  };

  return (
    <div className="space-y-6">
      <DemoBanner
        title="Platform Settings & Security Governance (Demo)"
        message="Configure frontend simulation parameters and review interface-level role-based access rules. Real authentication & cloud policies will be wired in backend phases."
        action={
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
          >
            <FiRefreshCw size={13} aria-hidden="true" />
            Reset All Demo Data
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        {/* Settings Form */}
        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
        >
          <h2 className="text-base font-extrabold text-ink">Simulation &amp; Portal Settings</h2>

          <div>
            <label htmlFor="set-name" className="mb-1.5 block text-xs font-bold text-slate-700">
              Platform Display Name *
            </label>
            <input
              id="set-name"
              value={form.platformName}
              onChange={(e) => {
                setForm({ ...form, platformName: e.target.value });
                setErrors({ ...errors, platformName: undefined });
              }}
              className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {errors.platformName && (
              <p className="mt-1 text-xs font-semibold text-red-600">{errors.platformName}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-gps" className="mb-1.5 block text-xs font-bold text-slate-700">
                Simulated GPS Ping (sec) *
              </label>
              <input
                id="set-gps"
                type="number"
                min="2"
                max="60"
                value={form.gpsIntervalSeconds}
                onChange={(e) => {
                  setForm({ ...form, gpsIntervalSeconds: e.target.value });
                  setErrors({ ...errors, gpsIntervalSeconds: undefined });
                }}
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
              {errors.gpsIntervalSeconds && (
                <p className="mt-1 text-xs font-semibold text-red-600">
                  {errors.gpsIntervalSeconds}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="set-delay" className="mb-1.5 block text-xs font-bold text-slate-700">
                Delay Threshold (min) *
              </label>
              <input
                id="set-delay"
                type="number"
                min="1"
                max="60"
                value={form.delayThresholdMinutes}
                onChange={(e) => {
                  setForm({ ...form, delayThresholdMinutes: e.target.value });
                  setErrors({ ...errors, delayThresholdMinutes: undefined });
                }}
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
              {errors.delayThresholdMinutes && (
                <p className="mt-1 text-xs font-semibold text-red-600">
                  {errors.delayThresholdMinutes}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
              <span className="font-semibold text-ink">Show Demo Data Badges in Header</span>
              <input
                type="checkbox"
                checked={form.showDemoWatermark}
                onChange={(e) => setForm({ ...form, showDemoWatermark: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
              <span className="font-semibold text-ink">Maintenance Notice Simulation</span>
              <input
                type="checkbox"
                checked={form.maintenanceSimulation}
                onChange={(e) => setForm({ ...form, maintenanceSimulation: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
          >
            <FiSave size={15} aria-hidden="true" />
            Save Settings
          </button>
        </form>

        {/* Security Design / RBAC Matrix */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <FiShield size={17} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-ink">
                Security Design &amp; Role Boundaries
              </h2>
              <p className="text-xs text-slate-500">
                Interface-level RBAC demonstration (backend enforcement planned)
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 pr-3">Role</th>
                  <th className="pb-2.5 pr-3">Scope</th>
                  <th className="pb-2.5">Super Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RBAC_POLICY_MATRIX.map((row) => (
                  <tr key={row.role}>
                    <td className="py-3 pr-3">
                      <StatusBadge label={row.role} />
                    </td>
                    <td className="py-3 pr-3 font-medium text-slate-700">{row.scope}</td>
                    <td className="py-3 font-bold">
                      {row.canManageCities ? (
                        <span className="text-emerald-600">Allowed</span>
                      ) : (
                        <span className="text-red-600">Blocked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
