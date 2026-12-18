import { useMemo, useState } from "react";
import { FiArrowRight, FiEdit2, FiEye, FiMap, FiMapPin, FiPlus, FiTrash2 } from "react-icons/fi";
import AdminFilterBar from "../../components/admin/AdminFilterBar.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";
import { OPERATOR_TYPES } from "../../data/demoAdminData.js";

const inputClasses =
  "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

const EMPTY_ROUTE_FORM = {
  code: "",
  name: "",
  operatorType: "APSRTC",
  operatorName: "APSRTC Kadapa Depot",
  origin: "",
  destination: "",
  distanceKm: 40,
  estimatedMinutes: 60,
  status: "Active",
};

export default function RouteManagementPage() {
  const {
    operators,
    routes,
    stops,
    buses,
    createRoute,
    updateRoute,
    addStopToRoute,
    removeStopFromRoute,
    addStop,
  } = useAdminPortal();

  const [search, setSearch] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [form, setForm] = useState(EMPTY_ROUTE_FORM);

  const [viewingRouteId, setViewingRouteId] = useState(null);
  const [managingStopsRouteId, setManagingStopsRouteId] = useState(null);
  const [stopToAddId, setStopToAddId] = useState("");
  const [newStopName, setNewStopName] = useState("");
  const [newStopArea, setNewStopArea] = useState("");

  const filteredRoutes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((route) => {
      if (operatorFilter !== "All" && route.operatorType !== operatorFilter) return false;
      if (statusFilter !== "All" && route.status !== statusFilter) return false;
      if (!q) return true;
      return (
        route.code.toLowerCase().includes(q) ||
        route.name.toLowerCase().includes(q) ||
        route.origin.toLowerCase().includes(q) ||
        route.destination.toLowerCase().includes(q)
      );
    });
  }, [routes, search, operatorFilter, statusFilter]);

  const viewingRoute = routes.find((r) => r.id === viewingRouteId) || null;
  const managingStopsRoute = routes.find((r) => r.id === managingStopsRouteId) || null;

  function openCreateModal() {
    setEditingRoute(null);
    setForm(EMPTY_ROUTE_FORM);
    setFormOpen(true);
  }

  function openEditModal(route) {
    setEditingRoute(route);
    setForm({
      code: route.code,
      name: route.name,
      operatorType: route.operatorType,
      operatorName: route.operatorName,
      origin: route.origin,
      destination: route.destination,
      distanceKm: route.distanceKm,
      estimatedMinutes: route.estimatedMinutes,
      status: route.status,
    });
    setFormOpen(true);
  }

  function handleOperatorTypeChange(nextType) {
    const firstMatching = operators.find((op) => op.type === nextType);
    setForm((prev) => ({
      ...prev,
      operatorType: nextType,
      operatorName: firstMatching ? firstMatching.name : "",
    }));
  }

  function handleSaveRoute(event) {
    event.preventDefault();
    const payload = {
      ...form,
      code: form.code.trim(),
      name: form.name.trim(),
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      distanceKm: Number(form.distanceKm) || 20,
      estimatedMinutes: Number(form.estimatedMinutes) || 35,
    };
    if (!payload.code || !payload.name) return;

    if (editingRoute) {
      updateRoute(editingRoute.id, payload);
    } else {
      createRoute({ ...payload, stopIds: [] });
    }
    setFormOpen(false);
  }

  function handleAddExistingStop(event) {
    event.preventDefault();
    if (!managingStopsRoute || !stopToAddId) return;
    addStopToRoute(managingStopsRoute.id, stopToAddId);
    setStopToAddId("");
  }

  function handleCreateAndAddStop(event) {
    event.preventDefault();
    if (!managingStopsRoute || !newStopName.trim()) return;
    const created = addStop({
      code: `STP-${Math.floor(100 + Math.random() * 900)}`,
      name: newStopName.trim(),
      area: newStopArea.trim() || "Local Corridor",
      shelterType: "Roadside Bay",
      status: "Active",
    });
    addStopToRoute(managingStopsRoute.id, created.id);
    setNewStopName("");
    setNewStopArea("");
  }

  const availableOperators = operators.filter((op) => op.type === form.operatorType);

  return (
    <div className="space-y-6">
      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search route code, corridor name, origin, or destination…"
        operatorFilter={operatorFilter}
        onOperatorChange={setOperatorFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={["All", "Active", "Draft", "Suspended"]}
        extraAction={
          <Button onClick={openCreateModal} className="min-h-11 px-4 py-2 text-xs sm:text-sm">
            <FiPlus size={16} aria-hidden="true" />
            Create Route
          </Button>
        }
      />

      <Card
        title="Transit Routes"
        subtitle="Create corridors, view stop sequences, add stops, and edit APSRTC & private routes."
        badge={<Badge variant="brand">{filteredRoutes.length} Routes</Badge>}
      >
        {filteredRoutes.length === 0 ? (
          <EmptyState
            icon={FiMap}
            title="No routes found"
            description="Adjust your filters or create a new sample route."
            actionLabel="Create sample route"
            onAction={openCreateModal}
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredRoutes.map((route) => {
              const routeStops = route.stopIds
                .map((id) => stops.find((s) => s.id === id))
                .filter(Boolean);
              const assignedBuses = buses.filter((b) => b.routeId === route.id);

              return (
                <article
                  key={route.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 transition-shadow hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="brand">{route.code}</Badge>
                          <Badge variant={route.operatorType === "APSRTC" ? "brand" : "sky"}>
                            {route.operatorType}
                          </Badge>
                          <Badge
                            variant={
                              route.status === "Active"
                                ? "emerald"
                                : route.status === "Draft"
                                  ? "amber"
                                  : "slate"
                            }
                          >
                            {route.status}
                          </Badge>
                        </div>
                        <h3 className="mt-2 text-base font-extrabold text-ink">
                          {route.name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {route.operatorName}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 text-xs font-bold text-ink">
                      <span>{route.origin}</span>
                      <FiArrowRight size={13} className="text-brand-600" aria-hidden="true" />
                      <span>{route.destination}</span>
                      <span className="ml-auto text-slate-500">
                        {route.distanceKm} km • {route.estimatedMinutes} mins
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-600">
                      <strong className="text-ink">{routeStops.length} stops:</strong>{" "}
                      {routeStops.length > 0
                        ? routeStops.map((s) => s.name).join(" → ")
                        : "No stops added yet"}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-400">
                      {assignedBuses.length} assigned bus{assignedBuses.length === 1 ? "" : "es"}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-3">
                    <button
                      type="button"
                      onClick={() => setViewingRouteId(route.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <FiEye size={13} aria-hidden="true" />
                      View Route
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(route)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <FiEdit2 size={13} aria-hidden="true" />
                      Edit Route
                    </button>
                    <button
                      type="button"
                      onClick={() => setManagingStopsRouteId(route.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700"
                    >
                      <FiMapPin size={13} aria-hidden="true" />
                      Add Stops
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Card>

      {/* Create / Edit Route Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingRoute ? `Edit Route ${editingRoute.code}` : "Create New Route"}
        subtitle="Configure corridor details and operator assignment (sample local state)."
      >
        <form onSubmit={handleSaveRoute} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="route-code" className="mb-1.5 block text-xs font-bold text-slate-600">
                Route Code
              </label>
              <input
                id="route-code"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. R-12"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="route-status" className="mb-1.5 block text-xs font-bold text-slate-600">
                Status
              </label>
              <select
                id="route-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClasses}
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="route-name" className="mb-1.5 block text-xs font-bold text-slate-600">
              Route Name
            </label>
            <input
              id="route-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Kadapa – Kamalapuram Shuttle"
              className={inputClasses}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="route-op-type" className="mb-1.5 block text-xs font-bold text-slate-600">
                Operator Type
              </label>
              <select
                id="route-op-type"
                value={form.operatorType}
                onChange={(e) => handleOperatorTypeChange(e.target.value)}
                className={inputClasses}
              >
                {OPERATOR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="route-op-name" className="mb-1.5 block text-xs font-bold text-slate-600">
                Operator
              </label>
              <select
                id="route-op-name"
                value={form.operatorName}
                onChange={(e) => setForm({ ...form, operatorName: e.target.value })}
                className={inputClasses}
              >
                {availableOperators.map((op) => (
                  <option key={op.id} value={op.name}>
                    {op.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="route-origin" className="mb-1.5 block text-xs font-bold text-slate-600">
                Origin
              </label>
              <input
                id="route-origin"
                required
                value={form.origin}
                onChange={(e) => setForm({ ...form, origin: e.target.value })}
                placeholder="e.g. Kadapa RTC Complex"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="route-destination" className="mb-1.5 block text-xs font-bold text-slate-600">
                Destination
              </label>
              <input
                id="route-destination"
                required
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                placeholder="e.g. Rajampet Bus Stand"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="route-distance" className="mb-1.5 block text-xs font-bold text-slate-600">
                Distance (km)
              </label>
              <input
                id="route-distance"
                type="number"
                min="1"
                value={form.distanceKm}
                onChange={(e) => setForm({ ...form, distanceKm: e.target.value })}
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="route-duration" className="mb-1.5 block text-xs font-bold text-slate-600">
                Est. Duration (mins)
              </label>
              <input
                id="route-duration"
                type="number"
                min="5"
                value={form.estimatedMinutes}
                onChange={(e) => setForm({ ...form, estimatedMinutes: e.target.value })}
                className={inputClasses}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setFormOpen(false)} className="min-h-10 px-4 py-2">
              Cancel
            </Button>
            <Button type="submit" className="min-h-10 px-5 py-2">
              {editingRoute ? "Save Route" : "Create Route"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Route Modal */}
      <Modal
        isOpen={Boolean(viewingRoute)}
        onClose={() => setViewingRouteId(null)}
        title={viewingRoute ? `${viewingRoute.code} — ${viewingRoute.name}` : "Route Details"}
        subtitle={viewingRoute ? `${viewingRoute.origin} to ${viewingRoute.destination}` : ""}
        badge={
          viewingRoute && (
            <Badge variant={viewingRoute.operatorType === "APSRTC" ? "brand" : "sky"}>
              {viewingRoute.operatorType} • {viewingRoute.operatorName}
            </Badge>
          )
        }
      >
        {viewingRoute && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-3.5 text-center">
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Distance</p>
                <p className="mt-0.5 text-sm font-extrabold text-ink">{viewingRoute.distanceKm} km</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Duration</p>
                <p className="mt-0.5 text-sm font-extrabold text-ink">{viewingRoute.estimatedMinutes} mins</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Status</p>
                <p className="mt-0.5 text-sm font-extrabold text-ink">{viewingRoute.status}</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Ordered Route Stops
              </h3>
              <ol className="mt-2.5 space-y-2">
                {viewingRoute.stopIds.map((stopId, idx) => {
                  const stop = stops.find((s) => s.id === stopId);
                  if (!stop) return null;
                  return (
                    <li
                      key={stop.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2 text-xs"
                    >
                      <span className="font-bold text-ink">
                        {idx + 1}. {stop.name}
                      </span>
                      <span className="text-slate-500">{stop.area}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button variant="secondary" onClick={() => setViewingRouteId(null)} className="min-h-10 px-4 py-2">
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Stops to Route Modal */}
      <Modal
        isOpen={Boolean(managingStopsRoute)}
        onClose={() => setManagingStopsRouteId(null)}
        title={`Manage Stops — ${managingStopsRoute?.code || ""}`}
        subtitle={managingStopsRoute?.name}
      >
        {managingStopsRoute && (
          <div className="space-y-5">
            <div>
              <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Current Stops ({managingStopsRoute.stopIds.length})
              </h3>
              {managingStopsRoute.stopIds.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                  No stops assigned to this route yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {managingStopsRoute.stopIds.map((stopId, index) => {
                    const stop = stops.find((s) => s.id === stopId);
                    if (!stop) return null;
                    return (
                      <li
                        key={stop.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <span className="font-bold text-ink">
                          {index + 1}. {stop.name}{" "}
                          <span className="font-medium text-slate-500">({stop.area})</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => removeStopFromRoute(managingStopsRoute.id, stop.id)}
                          aria-label={`Remove ${stop.name} from route`}
                          className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <form onSubmit={handleAddExistingStop} className="space-y-2 border-t border-slate-100 pt-4">
              <label htmlFor="existing-stop-select" className="block text-xs font-bold text-slate-600">
                Add Existing Stop
              </label>
              <div className="flex gap-2">
                <select
                  id="existing-stop-select"
                  value={stopToAddId}
                  onChange={(e) => setStopToAddId(e.target.value)}
                  className={inputClasses}
                >
                  <option value="">Choose a stop…</option>
                  {stops
                    .filter((s) => !managingStopsRoute.stopIds.includes(s.id))
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.area})
                      </option>
                    ))}
                </select>
                <Button type="submit" className="min-h-11 shrink-0 px-4 py-2 text-xs">
                  Add
                </Button>
              </div>
            </form>

            <form onSubmit={handleCreateAndAddStop} className="space-y-2 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold text-slate-600">Or Create &amp; Add New Stop</p>
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  value={newStopName}
                  onChange={(e) => setNewStopName(e.target.value)}
                  placeholder="Stop name"
                  className={inputClasses}
                />
                <input
                  value={newStopArea}
                  onChange={(e) => setNewStopArea(e.target.value)}
                  placeholder="Area / Town"
                  className={inputClasses}
                />
                <Button type="submit" variant="secondary" className="min-h-11 px-4 py-2 text-xs">
                  Create &amp; Add
                </Button>
              </div>
            </form>

            <div className="flex justify-end border-t border-slate-100 pt-3">
              <Button variant="secondary" onClick={() => setManagingStopsRouteId(null)} className="min-h-10 px-4 py-2">
                Done
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
