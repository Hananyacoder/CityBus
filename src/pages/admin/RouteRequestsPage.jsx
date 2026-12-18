import { useMemo, useState } from "react";
import { FiCheck, FiGitPullRequest, FiShield, FiX } from "react-icons/fi";
import AdminFilterBar from "../../components/admin/AdminFilterBar.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Card from "../../components/ui/Card.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";

function requestStatusVariant(status) {
  if (status === "Approved") return "emerald";
  if (status === "Rejected") return "red";
  return "amber";
}

export default function RouteRequestsPage() {
  const { routeRequests, updateRequestStatus } = useAdminPortal();
  const [search, setSearch] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routeRequests.filter((req) => {
      if (operatorFilter !== "All" && req.operatorType !== operatorFilter) return false;
      if (statusFilter !== "All" && req.status !== statusFilter) return false;
      if (!q) return true;
      return (
        req.title.toLowerCase().includes(q) ||
        req.requestCode.toLowerCase().includes(q) ||
        req.routeCode.toLowerCase().includes(q) ||
        req.operatorName.toLowerCase().includes(q)
      );
    });
  }, [routeRequests, search, operatorFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-xs leading-5 text-slate-600 shadow-sm"
      >
        <FiShield size={16} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
        <p>
          <strong className="text-ink">UI Preview Only:</strong> Approve and Reject actions only update sample local state for demonstration. Real route approval workflows must validate user permissions and roles on the backend.
        </p>
      </div>

      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search request code, title, route, or operator…"
        operatorFilter={operatorFilter}
        onOperatorChange={setOperatorFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={["All", "Pending", "Approved", "Rejected"]}
      />

      <Card
        title="Route Change Requests"
        subtitle="Review sample stop additions, schedule shifts, and diversion requests."
        badge={<Badge variant="brand">{filteredRequests.length} Requests</Badge>}
      >
        {filteredRequests.length === 0 ? (
          <EmptyState
            icon={FiGitPullRequest}
            title="No route change requests found"
            description="Adjust your filters to view sample requests."
          />
        ) : (
          <div className="space-y-3">
            {filteredRequests.map((req) => (
              <article
                key={req.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-400">
                      {req.requestCode}
                    </span>
                    <Badge variant="brand">{req.routeCode}</Badge>
                    <Badge variant={req.operatorType === "APSRTC" ? "brand" : "sky"}>
                      {req.operatorType}
                    </Badge>
                    <Badge variant={requestStatusVariant(req.status)} dot>
                      {req.status}
                    </Badge>
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-ink">{req.title}</h3>
                  <p className="mt-1 text-xs text-slate-600">{req.reason}</p>
                  <p className="mt-2 text-[11px] font-semibold text-slate-400">
                    {req.operatorName} • Submitted by {req.requestedBy} • {req.submittedAt}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateRequestStatus(req.id, "Approved")}
                    disabled={req.status === "Approved"}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FiCheck size={14} aria-hidden="true" />
                    Approve (Demo)
                  </button>
                  <button
                    type="button"
                    onClick={() => updateRequestStatus(req.id, "Rejected")}
                    disabled={req.status === "Rejected"}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FiX size={14} aria-hidden="true" />
                    Reject (Demo)
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
