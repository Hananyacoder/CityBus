import { useState } from "react";
import {
  FiActivity,
  FiBarChart2,
  FiBell,
  FiBriefcase,
  FiExternalLink,
  FiGrid,
  FiLogOut,
  FiMapPin,
  FiMenu,
  FiSettings,
  FiShield,
  FiUserCheck,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import ToastMessage from "./ui/ToastMessage.jsx";

export const SUPER_ADMIN_MENU = [
  { id: "overview", label: "Overview", icon: FiGrid },
  { id: "cities", label: "City Management", icon: FiMapPin },
  { id: "operators", label: "Transport Operator Management", icon: FiBriefcase },
  { id: "transport-admins", label: "Transport Admin Management", icon: FiUserCheck },
  { id: "users", label: "User Management", icon: FiUsers },
  { id: "monitoring", label: "Platform Monitoring", icon: FiActivity },
  { id: "analytics", label: "Analytics and Reports", icon: FiBarChart2 },
  { id: "notifications", label: "Notifications", icon: FiBell },
  { id: "settings", label: "Settings", icon: FiSettings },
];

export default function SuperAdminLayout({
  activeSection,
  onSelectSection,
  onLogout,
  session,
  unreadNotificationsCount,
  toast,
  onDismissToast,
  showDemoWatermark,
  onSimulateRoleSwitch,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentItem =
    SUPER_ADMIN_MENU.find((item) => item.id === activeSection) || SUPER_ADMIN_MENU[0];

  const handleNavClick = (sectionId) => {
    onSelectSection(sectionId);
    setSidebarOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-base font-extrabold text-white shadow-sm">
            C
          </span>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              city<span className="text-brand-600">bus</span>
            </span>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-600">
              Super Admin
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation drawer"
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <FiX size={19} />
        </button>
      </div>

      <div className="px-4 pt-4">
        <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
              <FiShield size={17} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-ink">{session?.name}</p>
              <p className="truncate text-[11px] font-semibold text-brand-700">
                Platform-Wide Access
              </p>
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="Super Admin Sidebar" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {SUPER_ADMIN_MENU.map(({ id, label, icon: Icon }) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavClick(id)}
              aria-current={active ? "page" : undefined}
              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-all ${
                active
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon size={17} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </span>
              {id === "notifications" && unreadNotificationsCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                    active ? "bg-white text-brand-700" : "bg-brand-100 text-brand-700"
                  }`}
                >
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
        >
          <FiLogOut size={17} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f4f8fd]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-slate-200/80 bg-white lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar navigation"
                className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-ink hover:bg-slate-50 lg:hidden"
              >
                <FiMenu size={19} />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                    {currentItem.label}
                  </h1>
                  {showDemoWatermark && (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                      Demo Data
                    </span>
                  )}
                </div>
                <p className="hidden text-xs font-medium text-slate-500 sm:block">
                  CityBus Cloud Platform · Multi-City &amp; Operator Governance
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600 md:flex">
                <span>Role Demo:</span>
                <select
                  aria-label="Simulate RBAC role view"
                  value="super_admin"
                  onChange={(e) => onSimulateRoleSwitch(e.target.value)}
                  className="bg-transparent font-bold text-brand-700 outline-none"
                >
                  <option value="super_admin">Super Admin (Full)</option>
                  <option value="transport_admin">Transport Admin (Scoped)</option>
                  <option value="driver">Driver (Restricted)</option>
                  <option value="passenger">Passenger (Restricted)</option>
                </select>
              </label>

              <button
                type="button"
                onClick={() => handleNavClick("notifications")}
                aria-label="Open notifications"
                className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:text-brand-600"
              >
                <FiBell size={18} />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-extrabold text-white">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              <Link
                to="/"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              >
                <span>Public Site</span>
                <FiExternalLink size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <ToastMessage toast={toast} onDismiss={onDismissToast} />
          {children}
        </main>
      </div>
    </div>
  );
}
