import { useEffect } from "react";
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import { Link } from "react-router-dom";
import Badge from "../ui/Badge.jsx";

export default function DashboardSidebar({
  navItems,
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  collapsed = false,
  onToggleCollapse,
  menuLabel = "Passenger Menu",
  demoNote = "Frontend preview with sample data only. No backend connected.",
  footerLinks = [{ to: "/", label: "Public Home" }],
}) {
  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") onCloseMobile();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  function handleNavClick(id) {
    onSelectSection(id);
    onCloseMobile();
  }

  const sidebarContent = (isMobileDrawer = false) => {
    const isCompact = collapsed && !isMobileDrawer;

    return (
      <div className="flex h-full flex-col justify-between bg-white">
        <div>
          <div
            className={`flex h-[72px] items-center border-b border-slate-200/80 px-4 ${
              isCompact ? "justify-center" : "justify-between"
            }`}
          >
            <Link
              to="/"
              className="flex items-center gap-2.5"
              aria-label="CityBus home"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-base font-extrabold text-white">
                C
              </span>
              {!isCompact && (
                <span className="text-lg font-extrabold tracking-tight text-ink">
                  city<span className="text-brand-600">bus</span>
                </span>
              )}
            </Link>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close sidebar navigation"
                className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-ink"
              >
                <FiX size={20} />
              </button>
            ) : (
              onToggleCollapse && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
                  title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
                  className="hidden h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-ink lg:grid"
                >
                  {isCompact ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
                </button>
              )
            )}
          </div>

          <div className="px-3 pt-4">
            {!isCompact && (
              <p className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                {menuLabel}
              </p>
            )}
            <nav aria-label="Dashboard sidebar navigation" className="space-y-1">
              {navItems.map(({ id, label, icon: Icon, badgeCount }) => {
                const isActive = activeSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNavClick(id)}
                    aria-current={isActive ? "page" : undefined}
                    title={isCompact ? label : undefined}
                    className={`group flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      isCompact ? "justify-center" : "justify-between"
                    } ${
                      isActive
                        ? "bg-brand-50 text-brand-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        size={18}
                        aria-hidden="true"
                        className={
                          isActive
                            ? "text-brand-600"
                            : "text-slate-400 group-hover:text-slate-600"
                        }
                      />
                      {!isCompact && <span>{label}</span>}
                    </span>
                    {!isCompact && badgeCount > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? "bg-brand-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="border-t border-slate-100 p-3">
          {!isCompact && (
            <div className="mb-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3">
              <Badge variant="amber">Demo Mode</Badge>
              <p className="mt-1.5 text-xs leading-4 text-amber-900/85">
                {demoNote}
              </p>
            </div>
          )}
          <div className="space-y-1.5">
            {footerLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={onCloseMobile}
                className={`flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 ${
                  isCompact ? "justify-center" : ""
                }`}
                title={link.label}
              >
                <FiArrowLeft size={15} aria-hidden="true" />
                {!isCompact && <span>{link.label}</span>}
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200/80 bg-white transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? "lg:w-[76px]" : "lg:w-64 xl:w-72"
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation drawer"
        >
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
