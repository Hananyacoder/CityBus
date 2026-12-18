import {
  FiActivity,
  FiBarChart2,
  FiBell,
  FiGitPullRequest,
  FiHome,
  FiMap,
  FiMapPin,
  FiNavigation,
  FiTruck,
  FiUsers,
} from "react-icons/fi";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";
import { ADMIN_DEMO_NOTICE, ADMIN_PROFILE } from "../../data/demoAdminData.js";
import DashboardLayout from "../layout/DashboardLayout.jsx";
import DemoBanner from "../ui/DemoBanner.jsx";

const ADMIN_ROUTES = [
  { id: "dashboard", path: "/admin", label: "Dashboard", subtitle: "Fleet, drivers, trips, passengers & route request summary", icon: FiHome },
  { id: "buses", path: "/admin/buses", label: "Bus Management", subtitle: "Add, edit, deactivate buses & assign operators or drivers", icon: FiTruck },
  { id: "drivers", path: "/admin/drivers", label: "Driver Management", subtitle: "Register, inspect, edit drivers & assign buses", icon: FiUsers },
  { id: "routes", path: "/admin/routes", label: "Route Management", subtitle: "Create routes, manage stops & edit corridor details", icon: FiMap },
  { id: "stops", path: "/admin/stops", label: "Stop Management", subtitle: "Manage local boarding points and transit hubs", icon: FiMapPin },
  { id: "trips", path: "/admin/trips", label: "Trip Monitoring", subtitle: "Monitor scheduled, active, delayed & completed trips", icon: FiActivity },
  { id: "tracking", path: "/admin/tracking", label: "Live Bus Tracking", subtitle: "Simulated live fleet telemetry along sample routes", icon: FiNavigation },
  { id: "requests", path: "/admin/requests", label: "Route Change Requests", subtitle: "Review sample stop and schedule change proposals", icon: FiGitPullRequest },
  { id: "notifications", path: "/admin/notifications", label: "Notifications", subtitle: "Operational alerts & sample broadcast messages", icon: FiBell },
  { id: "reports", path: "/admin/reports", label: "Reports", subtitle: "APSRTC & private operator analytics (sample data)", icon: FiBarChart2 },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { stats } = useAdminPortal();

  const currentRoute =
    ADMIN_ROUTES.find((route) => route.path === location.pathname) || ADMIN_ROUTES[0];

  const navItems = ADMIN_ROUTES.map((route) => ({
    id: route.id,
    label: route.label,
    icon: route.icon,
    badgeCount:
      route.id === "requests"
        ? stats.pendingRouteRequests
        : route.id === "notifications"
          ? stats.unreadNotifications
          : 0,
  }));

  function handleSelectSection(id) {
    const target = ADMIN_ROUTES.find((route) => route.id === id);
    if (target) navigate(target.path);
  }

  return (
    <DashboardLayout
      navItems={navItems}
      activeSection={currentRoute.id}
      onSelectSection={handleSelectSection}
      pageTitle={currentRoute.label}
      pageSubtitle={currentRoute.subtitle}
      passenger={ADMIN_PROFILE}
      userSubtitle={ADMIN_PROFILE.roleLabel}
      quickSearchLabel="Fleet & Buses"
      menuLabel="Transport Admin"
      demoNote="Sample UI only. Controls do not enforce security permissions or call backend APIs."
      footerLinks={[
        { to: "/dashboard", label: "Passenger Dashboard" },
        { to: "/", label: "Public Home" },
      ]}
      unreadCount={stats.unreadNotifications}
      onQuickSearch={() => navigate("/admin/buses")}
      onOpenNotifications={() => navigate("/admin/notifications")}
      onOpenProfile={() => navigate("/admin")}
    >
      <div className="space-y-6">
        <DemoBanner
          badge={ADMIN_DEMO_NOTICE.badge}
          label={ADMIN_DEMO_NOTICE.label}
          description={ADMIN_DEMO_NOTICE.description}
        />
        <Outlet />
      </div>
    </DashboardLayout>
  );
}
