import { useState } from "react";
import { FiBell, FiCloud, FiDatabase, FiRefreshCw, FiShield } from "react-icons/fi";
import {
  getFlaskAwsHealth,
  subscribeSnsAlerts,
  syncBusLocationToDynamoDB,
} from "../../services/flaskAwsApi.js";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import Card from "../ui/Card.jsx";

export default function CloudAwsStatusPanel({ selectedBus }) {
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState("");
  const [checking, setChecking] = useState(false);

  const [syncMessage, setSyncMessage] = useState("");
  const [protocol, setProtocol] = useState("email");
  const [endpoint, setEndpoint] = useState("");
  const [subMessage, setSubMessage] = useState("");

  async function handleCheckHealth() {
    setChecking(true);
    setHealthError("");
    try {
      const data = await getFlaskAwsHealth();
      setHealth(data);
    } catch {
      setHealth(null);
      setHealthError(
        "Python Flask AWS backend is not running on port 5001 (start flask-backend/app.py to connect)."
      );
    } finally {
      setChecking(false);
    }
  }

  async function handleSyncSelectedBus() {
    if (!selectedBus) return;
    setSyncMessage("");
    try {
      const resp = await syncBusLocationToDynamoDB(selectedBus);
      setSyncMessage(
        `Synced ${selectedBus.busNumber} (${resp.bus?.source || "flask"}) at [${selectedBus.coordinates[0]}, ${selectedBus.coordinates[1]}].`
      );
    } catch {
      setSyncMessage(
        "Could not reach Flask DynamoDB API on port 5001. Keeping local simulated state."
      );
    }
  }

  async function handleSubscribe(event) {
    event.preventDefault();
    if (!endpoint.trim()) return;
    setSubMessage("");
    try {
      const resp = await subscribeSnsAlerts({ protocol, endpoint: endpoint.trim() });
      const sub = resp.subscription;
      setSubMessage(
        sub?.subscribed
          ? `AWS SNS subscription created (${sub.subscriptionArn}).`
          : sub?.note || "SNS subscription recorded in local preview mode."
      );
      setEndpoint("");
    } catch {
      setSubMessage(
        "Flask SNS endpoint unreachable on port 5001. Start flask-backend to test SNS subscription."
      );
    }
  }

  return (
    <Card
      title="AWS Cloud & Python Flask Integration"
      subtitle="Connects to flask-backend (EC2 / IAM Role / DynamoDB / Amazon SNS)."
      badge={
        <Badge variant={health?.success ? "emerald" : "amber"}>
          {health?.success ? `Flask Connected (${health.awsMode})` : "Optional Cloud Link"}
        </Badge>
      }
      headerAction={
        <Button
          variant="secondary"
          onClick={handleCheckHealth}
          disabled={checking}
          className="min-h-9 px-3 py-1.5 text-xs"
        >
          <FiRefreshCw size={13} className={checking ? "animate-spin" : ""} aria-hidden="true" />
          {checking ? "Checking…" : "Check Flask & AWS"}
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
              <FiCloud size={12} className="text-brand-600" aria-hidden="true" />
              EC2 + Flask
            </p>
            <p className="mt-1 text-xs font-extrabold text-ink">
              {health ? health.service : "flask-backend/app.py"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
              <FiDatabase size={12} className="text-brand-600" aria-hidden="true" />
              DynamoDB
            </p>
            <p className="mt-1 text-xs font-extrabold text-ink">
              {health?.dynamodb?.engine || "citybus-buses / routes / alerts"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
              <FiShield size={12} className="text-brand-600" aria-hidden="true" />
              IAM Role
            </p>
            <p className="mt-1 text-xs font-extrabold text-ink">
              {health?.iam?.iamAuthenticated
                ? "EC2 IAM Role Active"
                : "Local / Instance Profile Ready"}
            </p>
          </div>
        </div>

        {healthError && (
          <p role="status" className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
            {healthError}
          </p>
        )}

        {selectedBus && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <span className="text-xs font-semibold text-slate-600">
              Push <strong className="text-ink">{selectedBus.busNumber}</strong> coordinates to Flask DynamoDB API
            </span>
            <Button
              variant="secondary"
              onClick={handleSyncSelectedBus}
              className="min-h-9 px-3 py-1.5 text-xs"
            >
              Sync to DynamoDB
            </Button>
          </div>
        )}

        {syncMessage && (
          <p role="status" className="rounded-xl bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700">
            {syncMessage}
          </p>
        )}

        <form onSubmit={handleSubscribe} className="space-y-2 border-t border-slate-100 pt-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <FiBell size={13} className="text-brand-600" aria-hidden="true" />
            Subscribe to Amazon SNS Route Alerts
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              aria-label="SNS subscription protocol"
              value={protocol}
              onChange={(e) => setProtocol(e.target.value)}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-ink outline-none focus:border-brand-500"
            >
              <option value="email">Email</option>
              <option value="sms">SMS</option>
            </select>
            <input
              type={protocol === "email" ? "email" : "tel"}
              required
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder={protocol === "email" ? "passenger@example.com" : "+919848012345"}
              className="min-h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-ink outline-none focus:border-brand-500"
            />
            <Button type="submit" className="min-h-10 px-4 py-2 text-xs">
              Subscribe SNS
            </Button>
          </div>
          {subMessage && (
            <p role="status" className="text-xs font-semibold text-brand-700">
              {subMessage}
            </p>
          )}
        </form>
      </div>
    </Card>
  );
}
