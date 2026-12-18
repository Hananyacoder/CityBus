import { useMemo, useState } from "react";
import { FiEdit2, FiMapPin, FiPlus } from "react-icons/fi";
import AdminFilterBar from "../../components/admin/AdminFilterBar.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { useAdminPortal } from "../../context/AdminPortalContext.jsx";

const inputClasses =
  "min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

const EMPTY_STOP_FORM = {
  code: "",
  name: "",
  area: "",
  shelterType: "Covered Bay",
  status: "Active",
};

export default function StopManagementPage() {
  const { stops, routes, addStop, updateStop } = useAdminPortal();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStop, setEditingStop] = useState(null);
  const [form, setForm] = useState(EMPTY_STOP_FORM);

  const filteredStops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stops.filter((stop) => {
      if (statusFilter !== "All" && stop.status !== statusFilter) return false;
      if (!q) return true;
      return (
        stop.name.toLowerCase().includes(q) ||
        stop.code.toLowerCase().includes(q) ||
        stop.area.toLowerCase().includes(q)
      );
    });
  }, [stops, search, statusFilter]);

  function openAddModal() {
    setEditingStop(null);
    setForm(EMPTY_STOP_FORM);
    setModalOpen(true);
  }

  function openEditModal(stop) {
    setEditingStop(stop);
    setForm({
      code: stop.code,
      name: stop.name,
      area: stop.area,
      shelterType: stop.shelterType,
      status: stop.status,
    });
    setModalOpen(true);
  }

  function handleSaveStop(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    if (editingStop) {
      updateStop(editingStop.id, form);
    } else {
      addStop(form);
    }
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search stop name, code, or area…"
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={["All", "Active", "Inactive"]}
        extraAction={
          <Button onClick={openAddModal} className="min-h-11 px-4 py-2 text-xs sm:text-sm">
            <FiPlus size={16} aria-hidden="true" />
            Add Stop
          </Button>
        }
      />

      <Card
        title="Bus Stops Directory"
        subtitle="Manage boarding points and check which sample corridors serve each stop."
        badge={<Badge variant="brand">{filteredStops.length} Stops</Badge>}
      >
        {filteredStops.length === 0 ? (
          <EmptyState
            icon={FiMapPin}
            title="No matching stops"
            description="Adjust your search or add a new sample bus stop."
            actionLabel="Add sample stop"
            onAction={openAddModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-3">Code</th>
                  <th className="pb-3 pr-3">Stop Name</th>
                  <th className="pb-3 pr-3">Area</th>
                  <th className="pb-3 pr-3">Facility</th>
                  <th className="pb-3 pr-3">Routes Serving</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStops.map((stop) => {
                  const servingRoutes = routes.filter((r) => r.stopIds.includes(stop.id));
                  return (
                    <tr key={stop.id}>
                      <td className="py-3.5 pr-3 text-xs font-extrabold text-brand-700">
                        {stop.code}
                      </td>
                      <td className="py-3.5 pr-3 font-bold text-ink">{stop.name}</td>
                      <td className="py-3.5 pr-3 text-xs text-slate-600">{stop.area}</td>
                      <td className="py-3.5 pr-3 text-xs text-slate-600">{stop.shelterType}</td>
                      <td className="py-3.5 pr-3">
                        <div className="flex flex-wrap gap-1">
                          {servingRoutes.length === 0 ? (
                            <span className="text-xs text-slate-400">None</span>
                          ) : (
                            servingRoutes.map((r) => (
                              <Badge key={r.id} variant="slate">
                                {r.code}
                              </Badge>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 pr-3">
                        <Badge variant={stop.status === "Active" ? "emerald" : "slate"} dot>
                          {stop.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(stop)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <FiEdit2 size={13} aria-hidden="true" />
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStop ? `Edit Stop — ${editingStop.name}` : "Add New Bus Stop"}
        subtitle="Sample stop record (local state only)."
      >
        <form onSubmit={handleSaveStop} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stop-code" className="mb-1.5 block text-xs font-bold text-slate-600">
                Stop Code
              </label>
              <input
                id="stop-code"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. KDP-08"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="stop-status" className="mb-1.5 block text-xs font-bold text-slate-600">
                Status
              </label>
              <select
                id="stop-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClasses}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="stop-name" className="mb-1.5 block text-xs font-bold text-slate-600">
              Stop Name
            </label>
            <input
              id="stop-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Devuni Kadapa Arch"
              className={inputClasses}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stop-area" className="mb-1.5 block text-xs font-bold text-slate-600">
                Area / Town
              </label>
              <input
                id="stop-area"
                required
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="e.g. Kadapa"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="stop-shelter" className="mb-1.5 block text-xs font-bold text-slate-600">
                Facility Type
              </label>
              <select
                id="stop-shelter"
                value={form.shelterType}
                onChange={(e) => setForm({ ...form, shelterType: e.target.value })}
                className={inputClasses}
              >
                <option value="Main Terminal">Main Terminal</option>
                <option value="Covered Bay">Covered Bay</option>
                <option value="Station Stand">Station Stand</option>
                <option value="Highway Shelter">Highway Shelter</option>
                <option value="Roadside Bay">Roadside Bay</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)} className="min-h-10 px-4 py-2">
              Cancel
            </Button>
            <Button type="submit" className="min-h-10 px-5 py-2">
              {editingStop ? "Save Stop" : "Add Stop"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
