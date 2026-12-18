import { Route, Routes, useLocation } from "react-router-dom";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import Footer from "./components/layout/Footer.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import { AdminPortalProvider } from "./context/AdminPortalContext.jsx";
import { SuperAdminProvider } from "./context/SuperAdminContext.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Home from "./pages/Home.jsx";
import LiveBusTracking from "./pages/LiveBusTracking.jsx";
import Login from "./pages/Login.jsx";
import PassengerDashboard from "./pages/PassengerDashboard.jsx";
import Register from "./pages/Register.jsx";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage.jsx";
import AdminNotificationsPage from "./pages/admin/AdminNotificationsPage.jsx";
import BusManagementPage from "./pages/admin/BusManagementPage.jsx";
import DriverManagementPage from "./pages/admin/DriverManagementPage.jsx";
import LiveTrackingPage from "./pages/admin/LiveTrackingPage.jsx";
import ReportsPage from "./pages/admin/ReportsPage.jsx";
import RouteManagementPage from "./pages/admin/RouteManagementPage.jsx";
import RouteRequestsPage from "./pages/admin/RouteRequestsPage.jsx";
import StopManagementPage from "./pages/admin/StopManagementPage.jsx";
import TripMonitoringPage from "./pages/admin/TripMonitoringPage.jsx";
import SuperAdminPortal from "./pages/superadmin/SuperAdminPortal.jsx";

function AdminPortalShell() {
  return (
    <AdminPortalProvider>
      <AdminLayout />
    </AdminPortalProvider>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isSuperAdminRoute = pathname.startsWith("/super-admin");
  const isPassengerDashboard = pathname.startsWith("/dashboard");
  const isAdminRoute = pathname.startsWith("/admin");

  if (isSuperAdminRoute) {
    return (
      <Routes>
        <Route path="/super-admin" element={<SuperAdminPortal />} />
        <Route path="/super-admin/:section" element={<SuperAdminPortal />} />
      </Routes>
    );
  }

  if (isPassengerDashboard) {
    return (
      <Routes>
        <Route path="/dashboard" element={<PassengerDashboard />} />
      </Routes>
    );
  }

  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminPortalShell />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="buses" element={<BusManagementPage />} />
          <Route path="drivers" element={<DriverManagementPage />} />
          <Route path="routes" element={<RouteManagementPage />} />
          <Route path="stops" element={<StopManagementPage />} />
          <Route path="trips" element={<TripMonitoringPage />} />
          <Route path="tracking" element={<LiveTrackingPage />} />
          <Route path="requests" element={<RouteRequestsPage />} />
          <Route path="notifications" element={<AdminNotificationsPage />} />
          <Route path="reports" element={<ReportsPage />} />
        </Route>
      </Routes>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/track" element={<LiveBusTracking />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <SuperAdminProvider>
      <AppShell />
    </SuperAdminProvider>
  );
}
