import { FiBell, FiHeart, FiMapPin, FiSearch, FiTruck } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";

export default function WelcomeSection({
  passenger,
  stats,
  onFocusSearch,
  onOpenFavourites,
}) {
  const quickStats = [
    {
      label: "Available Demo Buses",
      value: stats.availableBuses,
      icon: FiTruck,
      tone: "bg-brand-50 text-brand-600",
    },
    {
      label: "Favourite Routes",
      value: stats.favouriteRoutes,
      icon: FiHeart,
      tone: "bg-rose-50 text-rose-600",
    },
    {
      label: "Unread Alerts",
      value: stats.unreadNotifications,
      icon: FiBell,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Preferred Stop",
      value: passenger.preferredStop,
      icon: FiMapPin,
      tone: "bg-emerald-50 text-emerald-700",
      isText: true,
    },
  ];

  return (
    <section
      aria-label="Passenger welcome overview"
      className="bg-hero relative overflow-hidden rounded-3xl border border-slate-200/80 p-5 shadow-card sm:p-7"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" dot>
              Passenger Dashboard
            </Badge>
            <Badge variant="amber">Demo Data Preview</Badge>
          </div>

          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Welcome back, {passenger.name}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
            Explore sample local routes across Kadapa &amp; Rajampet, search buses by number, stop, or corridor, and preview trip tracking in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={onFocusSearch} className="min-h-11 px-4 py-2.5">
            <FiSearch size={16} aria-hidden="true" />
            Search Buses
          </Button>
          <Button
            variant="secondary"
            onClick={onOpenFavourites}
            className="min-h-11 px-4 py-2.5"
          >
            <FiHeart size={16} aria-hidden="true" />
            Favourite Routes
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickStats.map(({ label, value, icon: Icon, tone, isText }) => (
          <div
            key={label}
            className="flex items-center gap-3.5 rounded-2xl border border-white/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm"
          >
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone}`}
            >
              <Icon size={19} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">{label}</p>
              <p
                className={`mt-0.5 truncate font-extrabold text-ink ${
                  isText ? "text-sm" : "text-xl"
                }`}
                title={String(value)}
              >
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
