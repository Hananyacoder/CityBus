import { FiArrowLeft, FiLock, FiShield, FiUserCheck } from "react-icons/fi";
import { Link } from "react-router-dom";
import { RBAC_POLICY_MATRIX } from "../../data/superAdminDemoData.js";
import StatusBadge from "./ui/StatusBadge.jsx";

export default function AccessRestrictedView({ session, onSwitchRole }) {
  const isTransportAdmin = session?.roleKey === "transport_admin";

  return (
    <div className="min-h-screen bg-hero px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-card sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-600">
                <FiLock size={22} aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">
                  Interface-Level Security Demonstration
                </p>
                <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Super Admin Access Required
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                  {session ? (
                    <>
                      You are currently viewing as{" "}
                      <strong className="text-ink">{session.name}</strong> (
                      <strong className="text-ink">{session.role}</strong>). Only{" "}
                      <strong className="text-ink">Super Admin</strong> accounts have platform-wide
                      access to cities, transport operators, admins, and platform monitoring.
                    </>
                  ) : (
                    <>
                      No active Super Admin session is selected. Sign in on the Login page as{" "}
                      <strong className="text-ink">Super Admin</strong> or use the demo role switcher
                      below to preview the portal and role boundaries.
                    </>
                  )}
                </p>
              </div>
            </div>
            <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
              Frontend RBAC Demo
            </span>
          </div>

          {isTransportAdmin && (
            <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/70 p-4 text-sm text-brand-900">
              <p className="font-bold">Transport Admin Scope Boundary</p>
              <p className="mt-1 text-slate-700">
                Your demo account is restricted solely to{" "}
                <strong>{session.assignedOperator}</strong> in{" "}
                <strong>{session.assignedCity}</strong>. Transport Admins cannot modify other cities,
                other operators, or platform-wide Super Admin settings.
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSwitchRole("super_admin")}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              <FiShield size={16} aria-hidden="true" />
              Launch Super Admin Demo Session
            </button>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-brand-200 hover:bg-brand-50"
            >
              <FiUserCheck size={16} aria-hidden="true" />
              Go to Login Page
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <FiArrowLeft size={16} aria-hidden="true" />
              Back to Public CityBus
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-ink">Role Access Policy Preview</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Simulated client-side role rules. Backend enforcement will be added in future server milestones.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["transport_admin", "driver", "passenger"].map((roleKey) => (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => onSwitchRole(roleKey)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                    session?.roleKey === roleKey
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  Simulate {roleKey.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Access Scope</th>
                  <th className="pb-3 pr-4">Super Admin Portal</th>
                  <th className="pb-3">Policy Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RBAC_POLICY_MATRIX.map((row) => (
                  <tr key={row.role}>
                    <td className="py-3 pr-4">
                      <StatusBadge label={row.role} />
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-700">{row.scope}</td>
                    <td className="py-3 pr-4 font-bold">
                      {row.canManageCities ? (
                        <span className="text-emerald-600">Full Access</span>
                      ) : (
                        <span className="text-red-600">Restricted</span>
                      )}
                    </td>
                    <td className="py-3 text-xs text-slate-500">{row.note}</td>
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
