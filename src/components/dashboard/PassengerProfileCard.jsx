import { FiCreditCard, FiMail, FiMapPin, FiPhone, FiUser } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Card from "../ui/Card.jsx";

export default function PassengerProfileCard({
  passenger,
  onTogglePreference,
  detailed = false,
}) {
  const preferenceItems = [
    {
      key: "delayAlerts",
      label: "Route delay notifications",
      description: "Preview alerts when a saved demo route runs late.",
    },
    {
      key: "boardingReminders",
      label: "Boarding reminders",
      description: "Remind 10 minutes before scheduled departure.",
    },
    {
      key: "routeUpdates",
      label: "New local corridor notices",
      description: "Updates about Kadapa & Rajampet route additions.",
    },
  ];

  return (
    <Card
      title="Passenger Profile"
      subtitle="Sample commuter account details (local demo state)."
      badge={<Badge variant="amber">Demo Profile</Badge>}
    >
      <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-600 text-lg font-extrabold text-white shadow-sm">
          {passenger.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-extrabold text-ink">
              {passenger.name}
            </h3>
            <Badge variant="emerald">Active Demo</Badge>
          </div>
          <p className="mt-0.5 text-xs font-semibold text-slate-500">
            ID: {passenger.id} • {passenger.totalDemoTrips} sample trips
          </p>
        </div>
      </div>

      <dl className={`mt-4 grid gap-3 ${detailed ? "sm:grid-cols-2" : ""}`}>
        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
          <FiMail size={15} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Email
            </dt>
            <dd className="truncate text-xs font-semibold text-ink sm:text-sm">
              {passenger.email}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
          <FiPhone size={15} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Phone
            </dt>
            <dd className="truncate text-xs font-semibold text-ink sm:text-sm">
              {passenger.phone}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
          <FiMapPin size={15} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Preferred Boarding Stop
            </dt>
            <dd className="truncate text-xs font-semibold text-ink sm:text-sm">
              {passenger.preferredStop} ({passenger.city})
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
          <FiCreditCard size={15} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Transit Pass
            </dt>
            <dd className="truncate text-xs font-semibold text-ink sm:text-sm">
              {passenger.passType} • Valid thru {passenger.passValidUntil}
            </dd>
          </div>
        </div>
      </dl>

      {onTogglePreference && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-400">
            <FiUser size={13} aria-hidden="true" />
            Alert Preferences (Local Demo)
          </p>
          <div className="space-y-2.5">
            {preferenceItems.map(({ key, label, description }) => {
              const enabled = Boolean(passenger.preferences?.[key]);
              return (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-100 px-3.5 py-2.5 transition-colors hover:bg-slate-50"
                >
                  <div>
                    <span className="block text-xs font-bold text-ink">
                      {label}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {description}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => onTogglePreference(key)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
