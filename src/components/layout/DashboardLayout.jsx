import { useState } from "react";
import DashboardNavbar from "./DashboardNavbar.jsx";
import DashboardSidebar from "./DashboardSidebar.jsx";

export default function DashboardLayout({
  navItems,
  activeSection,
  onSelectSection,
  pageTitle,
  pageSubtitle,
  passenger,
  userSubtitle = "Passenger (Demo)",
  quickSearchLabel = "Search buses",
  menuLabel = "Passenger Menu",
  demoNote,
  footerLinks,
  unreadCount = 0,
  onQuickSearch,
  onOpenNotifications,
  onOpenProfile,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#f5f8fc] text-ink">
      <DashboardSidebar
        navItems={navItems}
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        menuLabel={menuLabel}
        demoNote={demoNote}
        footerLinks={footerLinks}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardNavbar
          title={pageTitle}
          subtitle={pageSubtitle}
          passenger={passenger}
          userSubtitle={userSubtitle}
          quickSearchLabel={quickSearchLabel}
          unreadCount={unreadCount}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onQuickSearch={onQuickSearch}
          onOpenNotifications={onOpenNotifications}
          onOpenProfile={onOpenProfile}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
