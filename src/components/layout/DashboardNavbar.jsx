import { FiBell, FiMenu, FiSearch } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";

export default function DashboardNavbar({
  title,
  subtitle,
  passenger,
  userSubtitle = "Passenger (Demo)",
  quickSearchLabel = "Search buses",
  unreadCount = 0,
  onOpenMobileMenu,
  onQuickSearch,
  onOpenNotifications,
  onOpenProfile,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-ink transition-colors hover:bg-slate-50 lg:hidden"
          >
            <FiMenu size={20} />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-base font-extrabold tracking-tight text-ink sm:text-lg">
                {title}
              </h1>
              <Badge variant="amber" className="hidden sm:inline-flex">
                Demo Data
              </Badge>
            </div>
            {subtitle && (
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {onQuickSearch && (
            <button
              type="button"
              onClick={onQuickSearch}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
            >
              <FiSearch size={15} aria-hidden="true" />
              <span className="hidden md:inline">{quickSearchLabel}</span>
            </button>
          )}

          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
            >
              <FiBell size={18} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>
          )}

          {passenger && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 transition-colors hover:border-brand-200 hover:bg-brand-50"
            >
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-xs font-extrabold text-white">
                {passenger.initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-bold leading-tight text-ink">
                  {passenger.name}
                </span>
                <span className="block text-[10px] font-medium text-slate-500">
                  {userSubtitle}
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
