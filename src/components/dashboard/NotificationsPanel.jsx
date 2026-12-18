import { useState } from "react";
import { FiAlertTriangle, FiBell, FiCheck, FiCheckCircle, FiInfo } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Card from "../ui/Card.jsx";
import EmptyState from "../ui/EmptyState.jsx";

function getNotificationIcon(type) {
  if (type === "warning") {
    return { Icon: FiAlertTriangle, tone: "bg-amber-100 text-amber-700" };
  }
  if (type === "success") {
    return { Icon: FiCheckCircle, tone: "bg-emerald-100 text-emerald-700" };
  }
  return { Icon: FiInfo, tone: "bg-brand-50 text-brand-600" };
}

export default function NotificationsPanel({
  notifications,
  onToggleRead,
  onMarkAllRead,
}) {
  const [filter, setFilter] = useState("all");

  const unreadCount = notifications.filter((item) => item.unread).length;
  const visibleNotifications =
    filter === "unread"
      ? notifications.filter((item) => item.unread)
      : notifications;

  return (
    <Card
      title="Notifications"
      subtitle="Sample service alerts and departure reminders."
      badge={
        <div className="flex items-center gap-2">
          {unreadCount > 0 && <Badge variant="brand">{unreadCount} Unread</Badge>}
          <Badge variant="amber">Demo</Badge>
        </div>
      }
      headerAction={
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                filter === "all" ? "bg-white text-ink shadow-sm" : "text-slate-500"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                filter === "unread" ? "bg-white text-ink shadow-sm" : "text-slate-500"
              }`}
            >
              Unread
            </button>
          </div>
          {unreadCount > 0 && onMarkAllRead && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-brand-600 hover:bg-brand-50"
            >
              <FiCheck size={13} aria-hidden="true" />
              Mark all read
            </button>
          )}
        </div>
      }
    >
      {visibleNotifications.length === 0 ? (
        <EmptyState
          icon={FiBell}
          title={filter === "unread" ? "All caught up" : "No notifications"}
          description="Sample travel alerts and route updates will appear here."
          className="py-7"
        />
      ) : (
        <ul className="space-y-3">
          {visibleNotifications.map((item) => {
            const { Icon, tone } = getNotificationIcon(item.type);
            return (
              <li
                key={item.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  item.unread
                    ? "border-brand-100 bg-brand-50/40"
                    : "border-slate-100 bg-slate-50/60"
                }`}
              >
                <span
                  className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}
                >
                  <Icon size={16} aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-ink">
                      {item.title}
                    </p>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    {item.message}
                  </p>
                  {onToggleRead && (
                    <button
                      type="button"
                      onClick={() => onToggleRead(item.id)}
                      className="mt-2 text-[11px] font-bold text-brand-600 hover:text-brand-700"
                    >
                      {item.unread ? "Mark as read" : "Mark as unread"}
                    </button>
                  )}
                </div>

                {item.unread && (
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600"
                    aria-label="Unread notification"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
