import { useState } from "react";
import { FiAlertTriangle, FiBell, FiCheck, FiCheckCircle, FiInfo, FiSend } from "react-icons/fi";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";
import { publishSnsAlert } from "../../services/flaskAwsApi.js";

const inputClasses =
  "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

function iconForType(type) {
  if (type === "warning") return { Icon: FiAlertTriangle, tone: "bg-amber-100 text-amber-700" };
  if (type === "success") return { Icon: FiCheckCircle, tone: "bg-emerald-100 text-emerald-700" };
  return { Icon: FiInfo, tone: "bg-brand-50 text-brand-600" };
}

export default function AdminNotificationsPage() {
  const {
    notifications,
    toggleNotificationRead,
    markAllNotificationsRead,
    addNotification,
  } = useAdminPortal();

  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("All Passengers & Drivers");
  const [type, setType] = useState("info");
  const [sendViaSns, setSendViaSns] = useState(true);
  const [dispatchNotice, setDispatchNotice] = useState("");

  const unreadCount = notifications.filter((n) => n.unread).length;
  const visible =
    filter === "unread" ? notifications.filter((n) => n.unread) : notifications;

  async function handleSendBroadcast(event) {
    event.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    addNotification({
      title: cleanTitle,
      message: cleanMessage,
      audience,
      type,
    });

    setDispatchNotice("");
    if (sendViaSns) {
      try {
        const res = await publishSnsAlert({
          title: cleanTitle,
          message: cleanMessage,
          routeCode: audience,
          severity: type,
        });
        setDispatchNotice(
          res.sns?.published
            ? `Saved in DynamoDB & published to Amazon SNS (MessageId: ${res.sns.messageId}).`
            : `Saved to Flask store (${res.sns?.note || "SNS local preview"}).`
        );
      } catch {
        setDispatchNotice(
          "Saved locally in Admin Portal. Flask + Amazon SNS backend (port 5001) was not reachable."
        );
      }
    } else {
      setDispatchNotice("Saved locally in Admin Portal preview.");
    }

    setTitle("");
    setMessage("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr] lg:items-start">
      <Card
        title="Operational Notifications"
        subtitle="Sample alerts from depots, drivers, and route queues."
        badge={
          <div className="flex items-center gap-2">
            {unreadCount > 0 && <Badge variant="brand">{unreadCount} Unread</Badge>}
            <Badge variant="amber">Sample</Badge>
          </div>
        }
        headerAction={
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`rounded-md px-2.5 py-1 ${
                  filter === "all" ? "bg-white text-ink shadow-sm" : "text-slate-500"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilter("unread")}
                className={`rounded-md px-2.5 py-1 ${
                  filter === "unread" ? "bg-white text-ink shadow-sm" : "text-slate-500"
                }`}
              >
                Unread
              </button>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-brand-600 hover:bg-brand-50"
              >
                <FiCheck size={13} aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>
        }
      >
        {visible.length === 0 ? (
          <EmptyState
            icon={FiBell}
            title="No notifications"
            description="Sample admin alerts will appear here."
          />
        ) : (
          <ul className="space-y-3">
            {visible.map((item) => {
              const { Icon, tone } = iconForType(item.type);
              return (
                <li
                  key={item.id}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                    item.unread
                      ? "border-brand-100 bg-brand-50/40"
                      : "border-slate-100 bg-slate-50/60"
                  }`}
                >
                  <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}>
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-ink">{item.title}</p>
                      <span className="text-[11px] font-semibold text-slate-400">{item.time}</span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{item.message}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <Badge variant="slate">{item.audience}</Badge>
                      <button
                        type="button"
                        onClick={() => toggleNotificationRead(item.id)}
                        className="text-[11px] font-bold text-brand-600 hover:text-brand-700"
                      >
                        {item.unread ? "Mark as read" : "Mark as unread"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card
        title="Compose Sample Alert"
        subtitle="Creates a local sample notification entry (no backend dispatch)."
        badge={<Badge variant="amber">Demo Only</Badge>}
      >
        <form onSubmit={handleSendBroadcast} className="space-y-4">
          <div>
            <label htmlFor="notif-title" className="mb-1.5 block text-xs font-bold text-slate-600">
              Alert Title
            </label>
            <input
              id="notif-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Festival shuttle active on R-01"
              className={inputClasses}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="notif-audience" className="mb-1.5 block text-xs font-bold text-slate-600">
                Target Audience
              </label>
              <select
                id="notif-audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className={inputClasses}
              >
                <option value="All Passengers & Drivers">All Passengers &amp; Drivers</option>
                <option value="APSRTC Depots">APSRTC Depots</option>
                <option value="Private Operators">Private Operators</option>
                <option value="Passengers">Passengers</option>
              </select>
            </div>
            <div>
              <label htmlFor="notif-type" className="mb-1.5 block text-xs font-bold text-slate-600">
                Severity
              </label>
              <select
                id="notif-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={inputClasses}
              >
                <option value="info">Info</option>
                <option value="warning">Delay / Warning</option>
                <option value="success">Service Update</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="notif-message" className="mb-1.5 block text-xs font-bold text-slate-600">
              Message
            </label>
            <textarea
              id="notif-message"
              required
              rows="3"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a sample operational notice…"
              className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm font-medium text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={sendViaSns}
              onChange={(e) => setSendViaSns(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Dispatch through Flask + DynamoDB + Amazon SNS (when running)
          </label>

          {dispatchNotice && (
            <p role="status" className="rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs font-semibold text-brand-700">
              {dispatchNotice}
            </p>
          )}

          <Button type="submit" className="min-h-11 w-full">
            <FiSend size={15} aria-hidden="true" />
            Add &amp; Dispatch Alert
          </Button>
        </form>
      </Card>
    </div>
  );
}
