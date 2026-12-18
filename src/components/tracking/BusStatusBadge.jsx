import Badge from "../ui/Badge.jsx";

const STATUS_VARIANTS = {
  Active: "emerald",
  Delayed: "amber",
  Stopped: "sky",
  Offline: "red",
};

export default function BusStatusBadge({ status, dot = true, className = "" }) {
  return (
    <Badge
      variant={STATUS_VARIANTS[status] || "slate"}
      dot={dot}
      className={className}
    >
      {status}
    </Badge>
  );
}
