import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_CITIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPERATORS,
  INITIAL_SETTINGS,
  INITIAL_SIMULATED_TRIPS,
  INITIAL_SYSTEM_SERVICES,
  INITIAL_TRANSPORT_ADMINS,
  INITIAL_USERS,
} from "../data/superAdminDemoData.js";

const SuperAdminContext = createContext(null);

const DEMO_SESSIONS = {
  super_admin: {
    role: "Super Admin",
    roleKey: "super_admin",
    name: "Demo Super Admin",
    email: "superadmin.demo@citybus.example",
    assignedOperator: "All Operators (Platform-Wide)",
    assignedCity: "All Cities",
  },
  transport_admin: {
    role: "Transport Admin",
    roleKey: "transport_admin",
    name: "Demo Transport Admin 01",
    email: "tadmin.kdp.demo@citybus.example",
    assignedOperator: "APSRTC — Kadapa Sample Unit",
    assignedCity: "Kadapa",
  },
  driver: {
    role: "Driver",
    roleKey: "driver",
    name: "Sample Driver 01",
    email: "driver01.demo@citybus.example",
    assignedOperator: "APSRTC — Kadapa Sample Unit",
    assignedCity: "Kadapa",
  },
  passenger: {
    role: "Passenger",
    roleKey: "passenger",
    name: "Sample Passenger 01",
    email: "passenger01.demo@citybus.example",
    assignedOperator: "None",
    assignedCity: "Kadapa",
  },
};

export function SuperAdminProvider({ children }) {
  const [session, setSession] = useState(null);
  const [cities, setCities] = useState(INITIAL_CITIES);
  const [operators, setOperators] = useState(INITIAL_OPERATORS);
  const [transportAdmins, setTransportAdmins] = useState(INITIAL_TRANSPORT_ADMINS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [trips, setTrips] = useState(INITIAL_SIMULATED_TRIPS);
  const [services, setServices] = useState(INITIAL_SYSTEM_SERVICES);
  const [activityLogs, setActivityLogs] = useState(INITIAL_ACTIVITY_LOGS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const pushLog = useCallback((action, severity = "Info", actor = "Super Admin Demo") => {
    setActivityLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        timestamp: "Simulated · Just now",
        actor,
        action,
        severity,
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const loginAsRole = useCallback(
    (roleKey, customEmail) => {
      const preset = DEMO_SESSIONS[roleKey] || DEMO_SESSIONS.passenger;
      setSession({
        ...preset,
        email: customEmail ? `${customEmail} (Demo)` : preset.email,
      });
    },
    []
  );

  const logoutSession = useCallback(() => {
    setSession(null);
    showToast("Signed out of the demo session.", "info");
  }, [showToast]);

  // City CRUD
  const addCity = useCallback(
    (payload) => {
      const newCity = {
        id: `CITY-${payload.code.toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`,
        name: payload.name.trim(),
        code: payload.code.trim().toUpperCase(),
        state: payload.state.trim(),
        region: payload.region.trim() || "Sample Region",
        centralHub: payload.centralHub.trim(),
        busStopsCount: Number(payload.busStopsCount) || 12,
        activeRoutesCount: Number(payload.activeRoutesCount) || 3,
        estimatedDailyRiders: Number(payload.estimatedDailyRiders) || 1200,
        status: payload.status || "Active",
        isSampleCity: true,
        notes: payload.notes?.trim() || "Demo city added in Super Admin frontend preview.",
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setCities((prev) => [newCity, ...prev]);
      pushLog(`Added sample city "${newCity.name}" (${newCity.code}).`, "Success");
      showToast(`City "${newCity.name}" added to demo registry.`);
    },
    [pushLog, showToast]
  );

  const updateCity = useCallback(
    (id, updates) => {
      setCities((prev) =>
        prev.map((city) =>
          city.id === id
            ? {
                ...city,
                ...updates,
                code: updates.code ? updates.code.trim().toUpperCase() : city.code,
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : city
        )
      );
      if (updates.name) {
        setOperators((prev) =>
          prev.map((op) => (op.cityId === id ? { ...op, cityName: updates.name } : op))
        );
      }
      pushLog(`Updated city details for ${updates.name || id}.`, "Info");
      showToast(`City "${updates.name || id}" updated successfully.`);
    },
    [pushLog, showToast]
  );

  const toggleCityStatus = useCallback(
    (id) => {
      let updatedName = id;
      let nextStatus = "Active";
      setCities((prev) =>
        prev.map((city) => {
          if (city.id !== id) return city;
          updatedName = city.name;
          nextStatus = city.status === "Active" ? "Inactive" : "Active";
          return { ...city, status: nextStatus, updatedAt: new Date().toISOString().slice(0, 10) };
        })
      );
      pushLog(`Changed status of "${updatedName}" to ${nextStatus}.`, "Info");
      showToast(`City "${updatedName}" is now ${nextStatus}.`);
    },
    [pushLog, showToast]
  );

  const deleteCity = useCallback(
    (id, name) => {
      setCities((prev) => prev.filter((city) => city.id !== id));
      pushLog(`Removed sample city "${name}" from demo state.`, "Warning");
      showToast(`City "${name}" removed from demo list.`, "info");
    },
    [pushLog, showToast]
  );

  // Operator CRUD
  const addOperator = useCallback(
    (payload) => {
      const targetCity = cities.find((c) => c.id === payload.cityId);
      const newOp = {
        id: `OPR-${String(Math.floor(100 + Math.random() * 899))}`,
        name: payload.name.trim(),
        category: payload.category,
        cityId: payload.cityId,
        cityName: targetCity ? targetCity.name : payload.cityName || "Kadapa",
        fleetCount: Number(payload.fleetCount) || 6,
        activeRoutes: Number(payload.activeRoutes) || 2,
        contactCode: payload.contactCode?.trim() || `DEMO-OPR-${Math.floor(10 + Math.random() * 89)}`,
        status: payload.status || "Active",
        isSampleRecord: true,
        notes: payload.notes?.trim() || "Sample operator entry added in frontend preview.",
      };
      setOperators((prev) => [newOp, ...prev]);
      pushLog(`Added ${newOp.category} "${newOp.name}" assigned to ${newOp.cityName}.`, "Success");
      showToast(`Operator "${newOp.name}" added.`);
    },
    [cities, pushLog, showToast]
  );

  const updateOperator = useCallback(
    (id, updates) => {
      const targetCity = cities.find((c) => c.id === updates.cityId);
      const resolvedCityName = targetCity ? targetCity.name : updates.cityName;
      setOperators((prev) =>
        prev.map((op) =>
          op.id === id
            ? {
                ...op,
                ...updates,
                cityName: resolvedCityName || op.cityName,
                fleetCount: Number(updates.fleetCount ?? op.fleetCount),
                activeRoutes: Number(updates.activeRoutes ?? op.activeRoutes),
              }
            : op
        )
      );
      setTransportAdmins((prev) =>
        prev.map((adm) =>
          adm.operatorId === id
            ? {
                ...adm,
                operatorName: updates.name || adm.operatorName,
                cityName: resolvedCityName || adm.cityName,
              }
            : adm
        )
      );
      pushLog(`Updated operator "${updates.name || id}".`, "Info");
      showToast(`Operator "${updates.name || id}" updated.`);
    },
    [cities, pushLog, showToast]
  );

  const toggleOperatorStatus = useCallback(
    (id) => {
      let label = id;
      let nextStatus = "Active";
      setOperators((prev) =>
        prev.map((op) => {
          if (op.id !== id) return op;
          label = op.name;
          nextStatus = op.status === "Active" ? "Inactive" : "Active";
          return { ...op, status: nextStatus };
        })
      );
      pushLog(`Set operator "${label}" to ${nextStatus}.`, "Info");
      showToast(`Operator "${label}" is now ${nextStatus}.`);
    },
    [pushLog, showToast]
  );

  const deleteOperator = useCallback(
    (id, name) => {
      setOperators((prev) => prev.filter((op) => op.id !== id));
      pushLog(`Deleted sample operator "${name}".`, "Warning");
      showToast(`Operator "${name}" deleted from demo registry.`, "info");
    },
    [pushLog, showToast]
  );

  // Transport Admin CRUD
  const addTransportAdmin = useCallback(
    (payload) => {
      const assignedOp = operators.find((op) => op.id === payload.operatorId);
      const newAdmin = {
        id: `TADM-${Math.floor(100 + Math.random() * 899)}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim() || "+91 90000 00199",
        operatorId: payload.operatorId,
        operatorName: assignedOp ? assignedOp.name : "Unassigned",
        cityName: assignedOp ? assignedOp.cityName : "Kadapa",
        accessScope: "Assigned Operator & City Only",
        status: payload.status || "Active",
        lastActive: "Simulated · Created just now",
      };
      setTransportAdmins((prev) => [newAdmin, ...prev]);
      setUsers((prev) => [
        {
          id: `USR-${Math.floor(100 + Math.random() * 899)}`,
          name: newAdmin.name,
          email: newAdmin.email,
          role: "Transport Admin",
          city: newAdmin.cityName,
          operator: newAdmin.operatorName,
          status: newAdmin.status,
          joinedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
      pushLog(
        `Created Transport Admin "${newAdmin.name}" scoped to ${newAdmin.operatorName}.`,
        "Success"
      );
      showToast(`Transport Admin "${newAdmin.name}" created and assigned.`);
    },
    [operators, pushLog, showToast]
  );

  const updateTransportAdmin = useCallback(
    (id, updates) => {
      const assignedOp = operators.find((op) => op.id === updates.operatorId);
      setTransportAdmins((prev) =>
        prev.map((adm) =>
          adm.id === id
            ? {
                ...adm,
                ...updates,
                operatorName: assignedOp ? assignedOp.name : adm.operatorName,
                cityName: assignedOp ? assignedOp.cityName : adm.cityName,
              }
            : adm
        )
      );
      pushLog(`Updated Transport Admin "${updates.name || id}".`, "Info");
      showToast(`Transport Admin "${updates.name || id}" updated.`);
    },
    [operators, pushLog, showToast]
  );

  const toggleTransportAdminStatus = useCallback(
    (id) => {
      let label = id;
      let nextStatus = "Active";
      setTransportAdmins((prev) =>
        prev.map((adm) => {
          if (adm.id !== id) return adm;
          label = adm.name;
          nextStatus = adm.status === "Active" ? "Inactive" : "Active";
          return { ...adm, status: nextStatus };
        })
      );
      pushLog(`Toggled Transport Admin "${label}" to ${nextStatus}.`, "Info");
      showToast(`Transport Admin "${label}" is now ${nextStatus}.`);
    },
    [pushLog, showToast]
  );

  const deleteTransportAdmin = useCallback(
    (id, name) => {
      setTransportAdmins((prev) => prev.filter((adm) => adm.id !== id));
      pushLog(`Deleted Transport Admin account "${name}".`, "Warning");
      showToast(`Transport Admin "${name}" removed.`, "info");
    },
    [pushLog, showToast]
  );

  // User Management CRUD
  const addUser = useCallback(
    (payload) => {
      const newUser = {
        id: `USR-${Math.floor(100 + Math.random() * 899)}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        role: payload.role,
        city: payload.city || "Kadapa",
        operator: payload.operator?.trim() || "—",
        status: payload.status || "Active",
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setUsers((prev) => [newUser, ...prev]);
      pushLog(`Added demo ${newUser.role} account "${newUser.name}".`, "Success");
      showToast(`${newUser.role} "${newUser.name}" added.`);
    },
    [pushLog, showToast]
  );

  const updateUser = useCallback(
    (id, updates) => {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)));
      pushLog(`Updated demo user "${updates.name || id}".`, "Info");
      showToast(`User "${updates.name || id}" updated.`);
    },
    [pushLog, showToast]
  );

  const toggleUserStatus = useCallback(
    (id) => {
      let label = id;
      let nextStatus = "Active";
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== id) return u;
          label = u.name;
          nextStatus = u.status === "Active" ? "Inactive" : "Active";
          return { ...u, status: nextStatus };
        })
      );
      pushLog(`Changed account status of "${label}" to ${nextStatus}.`, "Info");
      showToast(`Account "${label}" is now ${nextStatus}.`);
    },
    [pushLog, showToast]
  );

  const deleteUser = useCallback(
    (id, name) => {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      pushLog(`Removed demo user "${name}".`, "Warning");
      showToast(`User "${name}" removed.`, "info");
    },
    [pushLog, showToast]
  );

  // Simulated Monitoring Actions
  const simulateTelemetryRefresh = useCallback(() => {
    setTrips((prev) =>
      prev.map((trip) => ({
        ...trip,
        progress: trip.progress >= 95 ? 12 : Math.min(99, trip.progress + Math.floor(3 + Math.random() * 8)),
        passengersOnboard: Math.max(8, Math.min(52, trip.passengersOnboard + Math.floor(-3 + Math.random() * 7))),
        lastPing: "Simulated · Just now",
      }))
    );
    setServices((prev) =>
      prev.map((svc) => ({
        ...svc,
        latency: `${Math.floor(28 + Math.random() * 32)} ms`,
        status: svc.id === "SVC-SYNC" ? "Operational" : svc.status,
      }))
    );
    pushLog("Refreshed simulated telemetry and active trip metrics.", "Info", "Platform Monitor");
    showToast("Simulated platform telemetry refreshed.");
  }, [pushLog, showToast]);

  // Notifications Actions
  const sendNotification = useCallback(
    (payload) => {
      const next = {
        id: `NTF-${Math.floor(100 + Math.random() * 899)}`,
        title: payload.title.trim(),
        message: payload.message.trim(),
        audience: payload.audience,
        city: payload.city,
        severity: payload.severity,
        read: false,
        createdAt: "Simulated · Just now",
      };
      setNotifications((prev) => [next, ...prev]);
      pushLog(`Broadcast simulated notification "${next.title}" to ${next.audience}.`, "Success");
      showToast("Simulated notification broadcast sent.");
    },
    [pushLog, showToast]
  );

  const toggleNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }, []);

  const deleteNotification = useCallback(
    (id) => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      showToast("Notification dismissed.", "info");
    },
    [showToast]
  );

  // Settings & Reset
  const updateSettings = useCallback(
    (nextSettings) => {
      setSettings(nextSettings);
      pushLog("Updated demo platform configuration settings.", "Info");
      showToast("Demo platform settings saved.");
    },
    [pushLog, showToast]
  );

  const resetDemoData = useCallback(() => {
    setCities(INITIAL_CITIES);
    setOperators(INITIAL_OPERATORS);
    setTransportAdmins(INITIAL_TRANSPORT_ADMINS);
    setUsers(INITIAL_USERS);
    setTrips(INITIAL_SIMULATED_TRIPS);
    setServices(INITIAL_SYSTEM_SERVICES);
    setActivityLogs(INITIAL_ACTIVITY_LOGS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_SETTINGS);
    showToast("All demo data restored to initial sample values.", "info");
  }, [showToast]);

  const overviewStats = useMemo(() => {
    const totalBuses = operators.reduce((sum, op) => sum + (Number(op.fleetCount) || 0), 0);
    const totalDrivers = users.filter((u) => u.role === "Driver").length;
    const totalPassengers = users.filter((u) => u.role === "Passenger").length;
    return {
      totalCities: cities.length,
      activeCities: cities.filter((c) => c.status === "Active").length,
      totalOperators: operators.length,
      activeOperators: operators.filter((o) => o.status === "Active").length,
      totalBuses,
      totalDrivers,
      totalPassengers,
      activeTrips: trips.length,
    };
  }, [cities, operators, trips.length, users]);

  const value = useMemo(
    () => ({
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
    }),
    [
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
    ]
  );

  return <SuperAdminContext.Provider value={value}>{children}</SuperAdminContext.Provider>;
}

export function useSuperAdmin() {
  const ctx = useContext(SuperAdminContext);
  if (!ctx) throw new Error("useSuperAdmin must be used inside SuperAdminProvider");
  return ctx;
}
