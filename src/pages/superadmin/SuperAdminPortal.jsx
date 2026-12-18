import { useNavigate, useParams } from "react-router-dom";
import AccessRestrictedView from "../../components/superadmin/AccessRestrictedView.jsx";
import SuperAdminLayout, {
  SUPER_ADMIN_MENU,
} from "../../components/superadmin/SuperAdminLayout.jsx";
import { useSuperAdmin } from "../../context/SuperAdminContext.jsx";
import AnalyticsReportsSection from "./sections/AnalyticsReportsSection.jsx";
import CityManagementSection from "./sections/CityManagementSection.jsx";
import NotificationsSection from "./sections/NotificationsSection.jsx";
import OperatorManagementSection from "./sections/OperatorManagementSection.jsx";
import OverviewSection from "./sections/OverviewSection.jsx";
import PlatformMonitoringSection from "./sections/PlatformMonitoringSection.jsx";
import SettingsSection from "./sections/SettingsSection.jsx";
import TransportAdminSection from "./sections/TransportAdminSection.jsx";
import UserManagementSection from "./sections/UserManagementSection.jsx";

const VALID_SECTIONS = new Set(SUPER_ADMIN_MENU.map((item) => item.id));

export default function SuperAdminPortal() {
  const { section } = useParams();
  const navigate = useNavigate();

  const {
    session,
    loginAsRole,
    logoutSession,
    cities,
    addCity,
    updateCity,
    toggleCityStatus,
    deleteCity,
    operators,
    addOperator,
    updateOperator,
    toggleOperatorStatus,
    deleteOperator,
    transportAdmins,
    addTransportAdmin,
    updateTransportAdmin,
    toggleTransportAdminStatus,
    deleteTransportAdmin,
    users,
    addUser,
    updateUser,
    toggleUserStatus,
    deleteUser,
    trips,
    services,
    activityLogs,
    simulateTelemetryRefresh,
    notifications,
    sendNotification,
    toggleNotificationRead,
    deleteNotification,
    settings,
    updateSettings,
    resetDemoData,
    overviewStats,
    toast,
    showToast,
    dismissToast,
  } = useSuperAdmin();

  const activeSection = section && VALID_SECTIONS.has(section) ? section : "overview";

  const handleSelectSection = (nextSection) => {
    navigate(nextSection === "overview" ? "/super-admin" : `/super-admin/${nextSection}`);
  };

  const handleLogout = () => {
    logoutSession();
    navigate("/login");
  };

  // Interface-level RBAC check: only Super Admin can open the Super Admin Portal
  if (session?.roleKey !== "super_admin") {
    return (
      <AccessRestrictedView
        session={session}
        onSwitchRole={(roleKey) => {
          loginAsRole(roleKey);
          if (roleKey === "super_admin") {
            showToast("Entered Super Admin demo session.");
          }
        }}
      />
    );
  }

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <SuperAdminLayout
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      onLogout={handleLogout}
      session={session}
      unreadNotificationsCount={unreadNotificationsCount}
      toast={toast}
      onDismissToast={dismissToast}
      showDemoWatermark={settings.showDemoWatermark}
      onSimulateRoleSwitch={(roleKey) => {
        loginAsRole(roleKey);
      }}
    >
      {activeSection === "overview" && (
        <OverviewSection
          stats={overviewStats}
          cities={cities}
          operators={operators}
          trips={trips}
          activityLogs={activityLogs}
          onNavigateSection={handleSelectSection}
        />
      )}

      {activeSection === "cities" && (
        <CityManagementSection
          cities={cities}
          operators={operators}
          onAddCity={addCity}
          onUpdateCity={updateCity}
          onToggleCityStatus={toggleCityStatus}
          onDeleteCity={deleteCity}
        />
      )}

      {activeSection === "operators" && (
        <OperatorManagementSection
          operators={operators}
          cities={cities}
          onAddOperator={addOperator}
          onUpdateOperator={updateOperator}
          onToggleOperatorStatus={toggleOperatorStatus}
          onDeleteOperator={deleteOperator}
        />
      )}

      {activeSection === "transport-admins" && (
        <TransportAdminSection
          transportAdmins={transportAdmins}
          operators={operators}
          onAddAdmin={addTransportAdmin}
          onUpdateAdmin={updateTransportAdmin}
          onToggleAdminStatus={toggleTransportAdminStatus}
          onDeleteAdmin={deleteTransportAdmin}
        />
      )}

      {activeSection === "users" && (
        <UserManagementSection
          users={users}
          cities={cities}
          onAddUser={addUser}
          onUpdateUser={updateUser}
          onToggleUserStatus={toggleUserStatus}
          onDeleteUser={deleteUser}
        />
      )}

      {activeSection === "monitoring" && (
        <PlatformMonitoringSection
          services={services}
          trips={trips}
          activityLogs={activityLogs}
          onRefreshTelemetry={simulateTelemetryRefresh}
        />
      )}

      {activeSection === "analytics" && (
        <AnalyticsReportsSection
          cities={cities}
          operators={operators}
          onShowToast={showToast}
        />
      )}

      {activeSection === "notifications" && (
        <NotificationsSection
          notifications={notifications}
          cities={cities}
          onSendNotification={sendNotification}
          onToggleRead={toggleNotificationRead}
          onDeleteNotification={deleteNotification}
        />
      )}

      {activeSection === "settings" && (
        <SettingsSection
          settings={settings}
          onSaveSettings={updateSettings}
          onResetDemoData={resetDemoData}
        />
      )}
    </SuperAdminLayout>
  );
}
