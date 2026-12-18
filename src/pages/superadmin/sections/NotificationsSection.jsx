import { useMemo, useState } from "react";
import { FiBell, FiCheck, FiSend, FiTrash2 } from "react-icons/fi";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import StatusBadge from "../../../components/superadmin/ui/StatusBadge.jsx";

export default function NotificationsSection({
  notifications,
  cities,
  onSendNotification,
  onToggleRead,
  onDeleteNotification,
}) {
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [form, setForm] = useState({
    title: "",
    message: "",
    audience: "All Users",
    city: "All Cities",
    severity: "Info",
  });
  const [errors, setErrors] = useState({});

  const filtered = useMemo(
    () =>
      notifications.filter(
        (item) => severityFilter === "ALL" || item.severity === severityFilter
      ),
    [notifications, severityFilter]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = "Notification title is required.";
    if (!form.message.trim()) nextErrors.message = "Notification message is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSendNotification(form);
    setForm({
      title: "",
      message: "",
      audience: "All Users",
      city: "All Cities",
      severity: "Info",
    });
  };

  return (
    <div className="space-y-6">
      <DemoBanner
        title="Platform Notification Center (Simulated)"
        message="Send simulated platform-wide alerts or review system advisories. Broadcasts stay inside this frontend demo session."
      />

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.35fr]">
        {/* Broadcast Form */}
        <form
          noValidate
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <FiSend size={16} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-ink">Broadcast Simulated Alert</h2>
              <p className="text-xs text-slate-500">Target cities or user groups</p>
            </div>
          </div>

          <div>
            <label htmlFor="ntf-title" className="mb-1.5 block text-xs font-bold text-slate-700">
              Title *
            </label>
            <input
              id="ntf-title"
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setErrors({ ...errors, title: undefined });
              }}
              placeholder="e.g., Simulated Route Diversion Notice"
              className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {errors.title && <p className="mt-1 text-xs font-semibold text-red-600">{errors.title}</p>}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="ntf-aud" className="mb-1.5 block text-xs font-bold text-slate-700">
                Audience
              </label>
              <select
                id="ntf-aud"
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-ink outline-none focus:border-brand-500"
              >
                <option value="All Users">All Users</option>
                <option value="Transport Admins">Transport Admins</option>
                <option value="Drivers">Drivers</option>
                <option value="Passengers">Passengers</option>
              </select>
            </div>
            <div>
              <label htmlFor="ntf-city" className="mb-1.5 block text-xs font-bold text-slate-700">
                City
              </label>
              <select
                id="ntf-city"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-ink outline-none focus:border-brand-500"
              >
                <option value="All Cities">All Cities</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ntf-sev" className="mb-1.5 block text-xs font-bold text-slate-700">
                Severity
              </label>
              <select
                id="ntf-sev"
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-ink outline-none focus:border-brand-500"
              >
                <option value="Info">Info</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ntf-msg" className="mb-1.5 block text-xs font-bold text-slate-700">
              Message *
            </label>
            <textarea
              id="ntf-msg"
              rows={3}
              value={form.message}
              onChange={(e) => {
                setForm({ ...form, message: e.target.value });
                setErrors({ ...errors, message: undefined });
              }}
              placeholder="Write a clearly labelled demo notice..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {errors.message && (
              <p className="mt-1 text-xs font-semibold text-red-600">{errors.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
          >
            <FiSend size={15} aria-hidden="true" />
            Send Demo Broadcast
          </button>
        </form>

        {/* Notifications Feed */}
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FiBell className="text-brand-600" size={18} aria-hidden="true" />
              <h2 className="text-base font-extrabold text-ink">Platform Advisories</h2>
            </div>
            <select
              aria-label="Filter notifications by severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="min-h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 outline-none"
            >
              <option value="ALL">All Severities</option>
              <option value="Info">Info</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No notifications match the selected filter.
              </p>
            ) : (
              filtered.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 transition ${
                    item.read
                      ? "border-slate-100 bg-slate-50/50"
                      : "border-brand-100 bg-brand-50/40"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge label={item.severity} />
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 shadow-sm">
                        {item.city}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">{item.audience}</span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">{item.createdAt}</span>
                  </div>

                  <h3 className="mt-2 text-sm font-extrabold text-ink">{item.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">{item.message}</p>

                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleRead(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 hover:border-brand-200 hover:text-brand-700"
                    >
                      <FiCheck size={12} aria-hidden="true" />
                      {item.read ? "Mark Unread" : "Mark Read"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNotification(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-red-600 hover:border-red-200 hover:bg-red-50"
                    >
                      <FiTrash2 size={12} aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
