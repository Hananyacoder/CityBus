import axios from "axios";

const FLASK_API_BASE_URL =
  import.meta.env.VITE_FLASK_API_URL || "http://localhost:5001/api";

const flaskClient = axios.create({
  baseURL: FLASK_API_BASE_URL,
  timeout: 4000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function getFlaskAwsHealth() {
  const { data } = await flaskClient.get("/health");
  return data;
}

export async function fetchDynamoBuses(filters = {}) {
  const params = {};
  if (filters.city && filters.city !== "All") params.city = filters.city;
  if (filters.operator && filters.operator !== "All") params.operator = filters.operator;
  if (filters.routeId && filters.routeId !== "All") params.routeId = filters.routeId;
  if (filters.status && filters.status !== "All") params.status = filters.status;

  const { data } = await flaskClient.get("/buses", { params });
  return data;
}

export async function syncBusLocationToDynamoDB(bus) {
  if (!bus?.id || !Array.isArray(bus.coordinates)) {
    throw new Error("Bus coordinates are required to sync with DynamoDB.");
  }
  const { data } = await flaskClient.put(`/buses/${bus.id}/location`, {
    latitude: bus.coordinates[0],
    longitude: bus.coordinates[1],
    speedKmh: bus.speedKmh ?? 0,
    status: bus.status,
    estimatedArrivalTime: bus.estimatedArrivalTime,
  });
  return data;
}

export async function fetchAlertsFromDynamoDB() {
  const { data } = await flaskClient.get("/alerts");
  return data;
}

export async function publishSnsAlert({ title, message, routeCode = "ALL", severity = "info" }) {
  const { data } = await flaskClient.post("/alerts", {
    title,
    message,
    routeCode,
    severity,
  });
  return data;
}

export async function subscribeSnsAlerts({ protocol = "email", endpoint }) {
  const { data } = await flaskClient.post("/alerts/subscribe", {
    protocol,
    endpoint,
  });
  return data;
}
