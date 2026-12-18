export const EMPTY_SEARCH_CRITERIA = {
  searchBy: "all",
  busNumber: "",
  startingLocation: "",
  destination: "",
  route: "",
  busStop: "",
};

function matchesText(haystack, needle) {
  if (!needle) return true;
  return haystack.toLowerCase().includes(needle.trim().toLowerCase());
}

export function filterDemoBuses(buses, criteria, statusFilter = "All") {
  const mode = criteria.searchBy || "all";

  return buses.filter((bus) => {
    if (
      statusFilter !== "All" &&
      !bus.tripStatus.toLowerCase().includes(statusFilter.toLowerCase())
    ) {
      return false;
    }

    const matchesBusNumber =
      matchesText(bus.busNumber, criteria.busNumber) ||
      matchesText(bus.vehicleCode, criteria.busNumber);
    const matchesOrigin = matchesText(bus.startingPoint, criteria.startingLocation);
    const matchesDestination = matchesText(bus.destination, criteria.destination);
    const matchesRoute =
      matchesText(bus.routeCode, criteria.route) ||
      matchesText(bus.routeName, criteria.route);
    const matchesStop =
      !criteria.busStop.trim() ||
      bus.stops.some((stop) => matchesText(stop.name, criteria.busStop));

    if (mode === "busNumber") return matchesBusNumber;
    if (mode === "startingLocation") return matchesOrigin;
    if (mode === "destination") return matchesDestination;
    if (mode === "route") return matchesRoute;
    if (mode === "busStop") return matchesStop;

    return (
      matchesBusNumber &&
      matchesOrigin &&
      matchesDestination &&
      matchesRoute &&
      matchesStop
    );
  });
}

export function buildSearchLabel(criteria) {
  const mode = criteria.searchBy || "all";

  if (mode === "busNumber" && criteria.busNumber.trim()) {
    return `Bus: ${criteria.busNumber.trim()}`;
  }
  if (mode === "startingLocation" && criteria.startingLocation.trim()) {
    return `From: ${criteria.startingLocation.trim()}`;
  }
  if (mode === "destination" && criteria.destination.trim()) {
    return `To: ${criteria.destination.trim()}`;
  }
  if (mode === "route" && criteria.route.trim()) {
    return `Route: ${criteria.route.trim()}`;
  }
  if (mode === "busStop" && criteria.busStop.trim()) {
    return `Stop: ${criteria.busStop.trim()}`;
  }

  const parts = [];
  if (criteria.busNumber.trim()) parts.push(`Bus ${criteria.busNumber.trim()}`);
  if (criteria.startingLocation.trim() || criteria.destination.trim()) {
    parts.push(
      `${criteria.startingLocation.trim() || "Any"} → ${
        criteria.destination.trim() || "Any"
      }`
    );
  }
  if (criteria.route.trim()) parts.push(`Route ${criteria.route.trim()}`);
  if (criteria.busStop.trim()) parts.push(`Stop ${criteria.busStop.trim()}`);

  return parts.join(" • ");
}

export function extractDemoSearchOptions(buses) {
  const locationSet = new Set();
  const routeSet = new Set();
  const stopSet = new Set();

  buses.forEach((bus) => {
    locationSet.add(bus.startingPoint);
    locationSet.add(bus.destination);
    routeSet.add(`${bus.routeCode} ${bus.routeName}`);
    bus.stops.forEach((stop) => stopSet.add(stop.name));
  });

  return {
    locations: Array.from(locationSet).sort(),
    routes: Array.from(routeSet).sort(),
    stops: Array.from(stopSet).sort(),
  };
}
