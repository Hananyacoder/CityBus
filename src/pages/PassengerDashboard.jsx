import { useMemo, useRef, useState } from "react";
import {
  FiBell,
  FiClock,
  FiHeart,
  FiHome,
  FiSearch,
  FiUser,
} from "react-icons/fi";
import AvailableBusesSection from "../components/dashboard/AvailableBusesSection.jsx";
import BusSearchPanel from "../components/dashboard/BusSearchPanel.jsx";
import FavouriteRoutesList from "../components/dashboard/FavouriteRoutesList.jsx";
import NotificationsPanel from "../components/dashboard/NotificationsPanel.jsx";
import PassengerProfileCard from "../components/dashboard/PassengerProfileCard.jsx";
import RecentSearchesList from "../components/dashboard/RecentSearchesList.jsx";
import TrackBusModal from "../components/dashboard/TrackBusModal.jsx";
import WelcomeSection from "../components/dashboard/WelcomeSection.jsx";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";
import DemoBanner from "../components/ui/DemoBanner.jsx";
import {
  DEMO_BUSES,
  DEMO_DATA_NOTICE,
  DEMO_FAVOURITE_ROUTES,
  DEMO_NOTIFICATIONS,
  DEMO_PASSENGER,
  DEMO_RECENT_SEARCHES,
} from "../data/demoDashboardData.js";
import {
  buildSearchLabel,
  EMPTY_SEARCH_CRITERIA,
  extractDemoSearchOptions,
  filterDemoBuses,
} from "../utils/busFilters.js";

const SECTION_META = {
  overview: {
    title: "Passenger Dashboard",
    subtitle: "Welcome, search buses, saved routes, alerts & profile (Demo Data)",
  },
  search: {
    title: "Search Buses & Routes",
    subtitle: "Search by bus number, starting location, destination, route, or stop",
  },
  favourites: {
    title: "Favourite Routes",
    subtitle: "Your pinned local routes for quick access (Demo Data)",
  },
  recents: {
    title: "Recent Searches",
    subtitle: "Quickly re-run your previous sample bus searches",
  },
  notifications: {
    title: "Notifications",
    subtitle: "Sample service alerts, delays, and boarding reminders",
  },
  profile: {
    title: "Passenger Profile",
    subtitle: "Sample commuter profile and local alert preferences",
  },
};

export default function PassengerDashboard() {
  const [activeSection, setActiveSection] = useState("overview");
  const [searchCriteria, setSearchCriteria] = useState(EMPTY_SEARCH_CRITERIA);
  const [statusFilter, setStatusFilter] = useState("All");
  const [favouriteRoutes, setFavouriteRoutes] = useState(DEMO_FAVOURITE_ROUTES);
  const [recentSearches, setRecentSearches] = useState(DEMO_RECENT_SEARCHES);
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const [passenger, setPassenger] = useState(DEMO_PASSENGER);
  const [trackedBus, setTrackedBus] = useState(null);

  const searchInputRef = useRef(null);

  const searchOptions = useMemo(() => extractDemoSearchOptions(DEMO_BUSES), []);

  const filteredBuses = useMemo(
    () => filterDemoBuses(DEMO_BUSES, searchCriteria, statusFilter),
    [searchCriteria, statusFilter]
  );

  const favouriteRouteCodes = useMemo(
    () => new Set(favouriteRoutes.map((route) => route.routeCode)),
    [favouriteRoutes]
  );

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications]
  );

  const navItems = [
    { id: "overview", label: "Overview", icon: FiHome },
    { id: "search", label: "Search & Buses", icon: FiSearch, badgeCount: filteredBuses.length },
    { id: "favourites", label: "Favourite Routes", icon: FiHeart, badgeCount: favouriteRoutes.length },
    { id: "recents", label: "Recent Searches", icon: FiClock, badgeCount: recentSearches.length },
    { id: "notifications", label: "Notifications", icon: FiBell, badgeCount: unreadCount },
    { id: "profile", label: "Passenger Profile", icon: FiUser },
  ];

  function focusSearchInput() {
    if (activeSection !== "overview" && activeSection !== "search") {
      setActiveSection("search");
    }
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function handleSubmitSearch(nextCriteria) {
    const label = buildSearchLabel(nextCriteria);
    if (!label) return;

    setRecentSearches((prev) => {
      const withoutDuplicate = prev.filter((entry) => entry.label !== label);
      return [
        {
          id: `rec-${Date.now()}`,
          isDemo: true,
          searchBy: nextCriteria.searchBy || "all",
          label,
          criteria: { ...EMPTY_SEARCH_CRITERIA, ...nextCriteria },
          searchedAt: "Just now (Demo)",
        },
        ...withoutDuplicate,
      ].slice(0, 6);
    });
  }

  function handleResetSearch() {
    setSearchCriteria(EMPTY_SEARCH_CRITERIA);
    setStatusFilter("All");
  }

  function handleToggleFavouriteFromBus(bus) {
    setFavouriteRoutes((prev) => {
      const exists = prev.some((route) => route.routeCode === bus.routeCode);
      if (exists) {
        return prev.filter((route) => route.routeCode !== bus.routeCode);
      }
      return [
        {
          id: `fav-${bus.routeCode}-${Date.now()}`,
          isDemo: true,
          routeCode: bus.routeCode,
          routeName: bus.routeName,
          startingPoint: bus.startingPoint,
          destination: bus.destination,
          busNumber: bus.busNumber,
          nextDeparture: bus.departureTime,
          frequency: bus.frequency,
        },
        ...prev,
      ];
    });
  }

  function handleRemoveFavouriteRoute(routeCode) {
    setFavouriteRoutes((prev) =>
      prev.filter((route) => route.routeCode !== routeCode)
    );
  }

  function handleSelectFavouriteRoute(route) {
    const nextCriteria = {
      ...EMPTY_SEARCH_CRITERIA,
      searchBy: "route",
      route: route.routeCode,
    };
    setSearchCriteria(nextCriteria);
    setStatusFilter("All");
    handleSubmitSearch(nextCriteria);
    if (activeSection !== "overview") {
      setActiveSection("search");
    }
  }

  function handleApplyRecentSearch(item) {
    setSearchCriteria({ ...EMPTY_SEARCH_CRITERIA, ...item.criteria });
    setStatusFilter("All");
    if (activeSection !== "overview" && activeSection !== "search") {
      setActiveSection("search");
    }
  }

  function handleRemoveRecentSearch(id) {
    setRecentSearches((prev) => prev.filter((item) => item.id !== id));
  }

  function handleToggleNotificationRead(id) {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, unread: !item.unread } : item
      )
    );
  }

  function handleMarkAllNotificationsRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  }

  function handleTogglePreference(key) {
    setPassenger((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: !prev.preferences[key],
      },
    }));
  }

  const currentMeta = SECTION_META[activeSection] || SECTION_META.overview;

  return (
    <DashboardLayout
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      pageTitle={currentMeta.title}
      pageSubtitle={currentMeta.subtitle}
      passenger={passenger}
      unreadCount={unreadCount}
      onQuickSearch={focusSearchInput}
      onOpenNotifications={() => setActiveSection("notifications")}
      onOpenProfile={() => setActiveSection("profile")}
    >
      <div className="space-y-6">
        <DemoBanner
          badge={DEMO_DATA_NOTICE.badge}
          label={DEMO_DATA_NOTICE.label}
          description={DEMO_DATA_NOTICE.description}
        />

        {activeSection === "overview" && (
          <>
            <WelcomeSection
              passenger={passenger}
              stats={{
                availableBuses: filteredBuses.length,
                favouriteRoutes: favouriteRoutes.length,
                unreadNotifications: unreadCount,
              }}
              onFocusSearch={focusSearchInput}
              onOpenFavourites={() => setActiveSection("favourites")}
            />

            <BusSearchPanel
              criteria={searchCriteria}
              onChangeCriteria={setSearchCriteria}
              onSubmitSearch={handleSubmitSearch}
              onResetSearch={handleResetSearch}
              locations={searchOptions.locations}
              routes={searchOptions.routes}
              stops={searchOptions.stops}
              inputRef={searchInputRef}
            />

            <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr] xl:items-start">
              <div className="space-y-6">
                <AvailableBusesSection
                  buses={filteredBuses}
                  statusFilter={statusFilter}
                  onChangeStatusFilter={setStatusFilter}
                  favouriteRouteCodes={favouriteRouteCodes}
                  onToggleFavourite={handleToggleFavouriteFromBus}
                  onTrackBus={setTrackedBus}
                  onResetFilters={handleResetSearch}
                />
              </div>

              <div className="space-y-6">
                <FavouriteRoutesList
                  routes={favouriteRoutes}
                  onSelectRoute={handleSelectFavouriteRoute}
                  onRemoveRoute={handleRemoveFavouriteRoute}
                  compact
                />

                <RecentSearchesList
                  searches={recentSearches}
                  onApplySearch={handleApplyRecentSearch}
                  onRemoveSearch={handleRemoveRecentSearch}
                  onClearAll={() => setRecentSearches([])}
                />

                <NotificationsPanel
                  notifications={notifications}
                  onToggleRead={handleToggleNotificationRead}
                  onMarkAllRead={handleMarkAllNotificationsRead}
                />

                <PassengerProfileCard
                  passenger={passenger}
                  onTogglePreference={handleTogglePreference}
                />
              </div>
            </div>
          </>
        )}

        {activeSection === "search" && (
          <>
            <BusSearchPanel
              criteria={searchCriteria}
              onChangeCriteria={setSearchCriteria}
              onSubmitSearch={handleSubmitSearch}
              onResetSearch={handleResetSearch}
              locations={searchOptions.locations}
              routes={searchOptions.routes}
              stops={searchOptions.stops}
              inputRef={searchInputRef}
            />
            <AvailableBusesSection
              buses={filteredBuses}
              statusFilter={statusFilter}
              onChangeStatusFilter={setStatusFilter}
              favouriteRouteCodes={favouriteRouteCodes}
              onToggleFavourite={handleToggleFavouriteFromBus}
              onTrackBus={setTrackedBus}
              onResetFilters={handleResetSearch}
            />
          </>
        )}

        {activeSection === "favourites" && (
          <FavouriteRoutesList
            routes={favouriteRoutes}
            onSelectRoute={handleSelectFavouriteRoute}
            onRemoveRoute={handleRemoveFavouriteRoute}
          />
        )}

        {activeSection === "recents" && (
          <RecentSearchesList
            searches={recentSearches}
            onApplySearch={handleApplyRecentSearch}
            onRemoveSearch={handleRemoveRecentSearch}
            onClearAll={() => setRecentSearches([])}
          />
        )}

        {activeSection === "notifications" && (
          <NotificationsPanel
            notifications={notifications}
            onToggleRead={handleToggleNotificationRead}
            onMarkAllRead={handleMarkAllNotificationsRead}
          />
        )}

        {activeSection === "profile" && (
          <PassengerProfileCard
            passenger={passenger}
            onTogglePreference={handleTogglePreference}
            detailed
          />
        )}
      </div>

      <TrackBusModal bus={trackedBus} onClose={() => setTrackedBus(null)} />
    </DashboardLayout>
  );
}
