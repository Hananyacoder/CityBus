import { createContext, useContext, useMemo, useState } from "react";
import {
  INITIAL_ADMIN_NOTIFICATIONS,
  INITIAL_BUSES,
  INITIAL_DRIVERS,
  INITIAL_OPERATORS,
  INITIAL_REGISTERED_PASSENGERS,
  INITIAL_ROUTE_REQUESTS,
  INITIAL_ROUTES,
  INITIAL_STOPS,
  INITIAL_TRACKING,
  INITIAL_TRIPS,
} from "../data/demoAdminData.js";

const AdminPortalContext = createContext(null);

export function AdminPortalProvider({ children }) {
  const [operators] = useState(INITIAL_OPERATORS);
  const [buses, setBuses] = useState(INITIAL_BUSES);
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [routes, setRoutes] = useState(INITIAL_ROUTES);
  const [stops, setStops] = useState(INITIAL_STOPS);
  const [trips, setTrips] = useState(INITIAL_TRIPS);
  const [tracking, setTracking] = useState(INITIAL_TRACKING);
  const [routeRequests, setRouteRequests] = useState(INITIAL_ROUTE_REQUESTS);
  const [notifications, setNotifications] = useState(INITIAL_ADMIN_NOTIFICATIONS);
  const [registeredPassengers] = useState(INITIAL_REGISTERED_PASSENGERS);

  // Bus Management actions (local sample state only)
  function addBus(busData) {
    const newId = `bus-${Date.now()}`;
    const nextBus = { ...busData, id: newId };
    setBuses((prev) => [nextBus, ...prev]);

    if (busData.driverId) {
      setDrivers((prev) =>
        prev.map((drv) =>
          drv.id === busData.driverId
            ? { ...drv, assignedBusId: newId, status: "On Duty" }
            : drv.assignedBusId === newId
              ? { ...drv, assignedBusId: "" }
              : drv
        )
      );
    }
  }

  function updateBus(busId, updates) {
    setBuses((prev) =>
      prev.map((bus) => (bus.id === busId ? { ...bus, ...updates } : bus))
    );

    if (Object.prototype.hasOwnProperty.call(updates, "driverId")) {
      const nextDriverId = updates.driverId;
      setDrivers((prev) =>
        prev.map((drv) => {
          if (nextDriverId && drv.id === nextDriverId) {
            return { ...drv, assignedBusId: busId, status: "On Duty" };
          }
          if (drv.assignedBusId === busId && drv.id !== nextDriverId) {
            return { ...drv, assignedBusId: "" };
          }
          return drv;
        })
      );
    }
  }

  function toggleBusActiveStatus(busId) {
    setBuses((prev) =>
      prev.map((bus) => {
        if (bus.id !== busId) return bus;
        return {
          ...bus,
          status: bus.status === "Inactive" ? "Active" : "Inactive",
        };
      })
    );
  }

  function deleteBus(busId) {
    setBuses((prev) => prev.filter((bus) => bus.id !== busId));
    setDrivers((prev) =>
      prev.map((drv) =>
        drv.assignedBusId === busId ? { ...drv, assignedBusId: "" } : drv
      )
    );
    setTrips((prev) => prev.filter((trip) => trip.busId !== busId));
    setTracking((prev) => prev.filter((item) => item.busId !== busId));
  }

  // Driver Management actions
  function addDriver(driverData) {
    const newId = `drv-${Date.now()}`;
    const nextDriver = { ...driverData, id: newId };
    setDrivers((prev) => [nextDriver, ...prev]);

    if (driverData.assignedBusId) {
      setBuses((prev) =>
        prev.map((bus) =>
          bus.id === driverData.assignedBusId
            ? { ...bus, driverId: newId }
            : bus.driverId === newId
              ? { ...bus, driverId: "" }
              : bus
        )
      );
    }
  }

  function updateDriver(driverId, updates) {
    setDrivers((prev) =>
      prev.map((drv) => (drv.id === driverId ? { ...drv, ...updates } : drv))
    );

    if (Object.prototype.hasOwnProperty.call(updates, "assignedBusId")) {
      const nextBusId = updates.assignedBusId;
      setBuses((prev) =>
        prev.map((bus) => {
          if (nextBusId && bus.id === nextBusId) {
            return { ...bus, driverId };
          }
          if (bus.driverId === driverId && bus.id !== nextBusId) {
            return { ...bus, driverId: "" };
          }
          return bus;
        })
      );
    }
  }

  // Route Management actions
  function createRoute(routeData) {
    const newId = `route-${Date.now()}`;
    setRoutes((prev) => [{ ...routeData, id: newId }, ...prev]);
  }

  function updateRoute(routeId, updates) {
    setRoutes((prev) =>
      prev.map((route) => (route.id === routeId ? { ...route, ...updates } : route))
    );
  }

  function addStopToRoute(routeId, stopId) {
    setRoutes((prev) =>
      prev.map((route) => {
        if (route.id !== routeId) return route;
        if (route.stopIds.includes(stopId)) return route;
        return { ...route, stopIds: [...route.stopIds, stopId] };
      })
    );
  }

  function removeStopFromRoute(routeId, stopId) {
    setRoutes((prev) =>
      prev.map((route) => {
        if (route.id !== routeId) return route;
        return {
          ...route,
          stopIds: route.stopIds.filter((id) => id !== stopId),
        };
      })
    );
  }

  // Stop Management actions
  function addStop(stopData) {
    const newId = `stop-${Date.now()}`;
    const created = { ...stopData, id: newId };
    setStops((prev) => [created, ...prev]);
    return created;
  }

  function updateStop(stopId, updates) {
    setStops((prev) =>
      prev.map((stop) => (stop.id === stopId ? { ...stop, ...updates } : stop))
    );
  }

  // Trip Monitoring actions
  function updateTripStatus(tripId, status) {
    setTrips((prev) =>
      prev.map((trip) => (trip.id === tripId ? { ...trip, status } : trip))
    );
  }

  // Live Tracking simulation action
  function simulateTrackingPing(busId) {
    const bus = buses.find((b) => b.id === busId);
    const route = bus ? routes.find((r) => r.id === bus.routeId) : null;
    const stopCount = route?.stopIds.length || 3;

    setTracking((prev) => {
      const existing = prev.find((t) => t.busId === busId);
      if (!existing) {
        return [
          ...prev,
          {
            busId,
            currentStopIndex: 0,
            speedKmh: 45,
            gpsSignal: "Simulated",
            lastUpdated: "Just now (Demo)",
            etaNextStop: "9 mins",
          },
        ];
      }
      return prev.map((item) => {
        if (item.busId !== busId) return item;
        const nextIndex = (item.currentStopIndex + 1) % stopCount;
        return {
          ...item,
          currentStopIndex: nextIndex,
          speedKmh: nextIndex === stopCount - 1 ? 18 : 48,
          lastUpdated: "Just now (Demo)",
          etaNextStop: nextIndex === stopCount - 1 ? "Arriving" : "7 mins",
        };
      });
    });
  }

  // Route Change Request local preview actions
  function updateRequestStatus(requestId, status) {
    setRouteRequests((prev) =>
      prev.map((req) => (req.id === requestId ? { ...req, status } : req))
    );
  }

  // Notifications actions
  function toggleNotificationRead(id) {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: !item.unread } : item))
    );
  }

  function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  }

  function addNotification({ title, message, audience, type = "info" }) {
    setNotifications((prev) => [
      {
        id: `anotif-${Date.now()}`,
        title,
        message,
        audience,
        type,
        time: "Just now (Demo)",
        unread: true,
      },
      ...prev,
    ]);
  }

  const stats = useMemo(
    () => ({
      totalBuses: buses.length,
      activeBuses: buses.filter((b) => b.status === "Active").length,
      registeredDrivers: drivers.length,
      activeTrips: trips.filter((t) => t.status !== "Completed").length,
      registeredPassengers,
      pendingRouteRequests: routeRequests.filter((r) => r.status === "Pending").length,
      unreadNotifications: notifications.filter((n) => n.unread).length,
    }),
    [buses, drivers, trips, registeredPassengers, routeRequests, notifications]
  );

  const value = {
    operators,
    buses,
    drivers,
    routes,
    stops,
    trips,
    tracking,
    routeRequests,
    notifications,
    stats,
    addBus,
    updateBus,
    toggleBusActiveStatus,
    deleteBus,
    addDriver,
    updateDriver,
    createRoute,
    updateRoute,
    addStopToRoute,
    removeStopFromRoute,
    addStop,
    updateStop,
    updateTripStatus,
    simulateTrackingPing,
    updateRequestStatus,
    toggleNotificationRead,
    markAllNotificationsRead,
    addNotification,
  };

  return (
    <AdminPortalContext.Provider value={value}>
      {children}
    </AdminPortalContext.Provider>
  );
}

export function useAdminPortal() {
  const ctx = useContext(AdminPortalContext);
  if (!ctx) {
    throw new Error("useAdminPortal must be used inside AdminPortalProvider");
  }
  return ctx;
}
