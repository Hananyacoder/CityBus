import { useMemo, useState } from "react";
import { FiEdit2, FiEye, FiMapPin, FiPower, FiTrash2 } from "react-icons/fi";
import ConfirmDialog from "../../../components/superadmin/ui/ConfirmDialog.jsx";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import Modal from "../../../components/superadmin/ui/Modal.jsx";
import StatusBadge from "../../../components/superadmin/ui/StatusBadge.jsx";
import TableToolbar from "../../../components/superadmin/ui/TableToolbar.jsx";

const EMPTY_CITY_FORM = {
  name: "",
  code: "",
  state: "Andhra Pradesh",
  region: "",
  centralHub: "",
  busStopsCount: "15",
  activeRoutesCount: "4",
  estimatedDailyRiders: "1500",
  status: "Active",
  notes: "",
};

export default function CityManagementSection({
  cities,
  operators,
  onAddCity,
  onUpdateCity,
  onToggleCityStatus,
  onDeleteCity,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [editingCity, setEditingCity] = useState(null);
  const [form, setForm] = useState(EMPTY_CITY_FORM);
  const [errors, setErrors] = useState({});

  const [viewingCity, setViewingCity] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredCities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cities.filter((city) => {
      const matchesStatus = statusFilter === "ALL" || city.status === statusFilter;
      const matchesQuery =
        !q ||
        city.name.toLowerCase().includes(q) ||
        city.code.toLowerCase().includes(q) ||
        city.state.toLowerCase().includes(q) ||
        city.centralHub.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [cities, search, statusFilter]);

  const openAddModal = () => {
    setEditingCity(null);
    setForm(EMPTY_CITY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEditModal = (city) => {
    setEditingCity(city);
    setForm({
      name: city.name,
      code: city.code,
      state: city.state,
      region: city.region,
      centralHub: city.centralHub,
      busStopsCount: String(city.busStopsCount),
      activeRoutesCount: String(city.activeRoutesCount),
      estimatedDailyRiders: String(city.estimatedDailyRiders),
      status: city.status,
      notes: city.notes || "",
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "City name is required.";
    if (!form.code.trim()) nextErrors.code = "City code is required (e.g., KDP).";
    else if (form.code.trim().length < 2 || form.code.trim().length > 5) {
      nextErrors.code = "City code should be 2–5 characters.";
    }
    if (!form.state.trim()) nextErrors.state = "State is required.";
    if (!form.centralHub.trim()) nextErrors.centralHub = "Central transit hub name is required.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (editingCity) {
      onUpdateCity(editingCity.id, {
        ...form,
        busStopsCount: Number(form.busStopsCount) || 12,
        activeRoutesCount: Number(form.activeRoutesCount) || 3,
        estimatedDailyRiders: Number(form.estimatedDailyRiders) || 1200,
      });
    } else {
      onAddCity(form);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <DemoBanner
        title="Sample City Registry"
        message="Starts with Kadapa and Rajampet as clearly labelled sample cities. You can add, edit, inspect, activate/deactivate, or remove demo cities in this frontend preview."
      />

      <TableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search city name, code, or hub..."
        filters={[
          {
            id: "city-status",
            label: "Filter by status",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: "ALL", label: "All Statuses" },
              { value: "Active", label: "Active Only" },
              { value: "Inactive", label: "Inactive Only" },
            ],
          },
        ]}
        actionLabel="Add City"
        onAction={openAddModal}
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">City</th>
                <th className="px-5 py-3.5">Code &amp; Region</th>
                <th className="px-5 py-3.5">Central Hub (Sample)</th>
                <th className="px-5 py-3.5">Operators</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCities.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    No sample cities match your current search or filter.
                  </td>
                </tr>
              ) : (
                filteredCities.map((city) => {
                  const linkedOperators = operators.filter((op) => op.cityId === city.id).length;
                  return (
                    <tr key={city.id} className="transition hover:bg-brand-50/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                            <FiMapPin size={16} aria-hidden="true" />
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-ink">{city.name}</span>
                              <StatusBadge label="Sample" />
                            </div>
                            <span className="text-xs text-slate-400">{city.state}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                          {city.code}
                        </span>
                        <p className="mt-1 text-xs text-slate-500">{city.region}</p>
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-700">{city.centralHub}</td>
                      <td className="px-5 py-4 font-bold text-ink">
                        {linkedOperators} <span className="text-xs font-normal text-slate-500">assigned</span>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge label={city.status} dot />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingCity(city)}
                            title="View city details"
                            aria-label={`View ${city.name} details`}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                          >
                            <FiEye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(city)}
                            title="Edit city"
                            aria-label={`Edit ${city.name}`}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                          >
                            <FiEdit2 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleCityStatus(city.id)}
                            title={city.status === "Active" ? "Deactivate city" : "Activate city"}
                            aria-label={`${city.status === "Active" ? "Deactivate" : "Activate"} ${city.name}`}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                          >
                            <FiPower size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(city)}
                            title="Delete city"
                            aria-label={`Delete ${city.name}`}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit City Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingCity ? `Edit City — ${editingCity.name}` : "Add Sample City"}
        subtitle="Frontend demo record — changes remain in memory during this session."
      >
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city-name" className="mb-1.5 block text-xs font-bold text-slate-700">
                City Name *
              </label>
              <input
                id="city-name"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  setErrors({ ...errors, name: undefined });
                }}
                placeholder="e.g., Proddatur (Sample)"
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
              {errors.name && <p className="mt-1 text-xs font-semibold text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="city-code" className="mb-1.5 block text-xs font-bold text-slate-700">
                City Code *
              </label>
              <input
                id="city-code"
                value={form.code}
                onChange={(e) => {
                  setForm({ ...form, code: e.target.value });
                  setErrors({ ...errors, code: undefined });
                }}
                placeholder="e.g., PDT"
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm uppercase text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
              {errors.code && <p className="mt-1 text-xs font-semibold text-red-600">{errors.code}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city-state" className="mb-1.5 block text-xs font-bold text-slate-700">
                State *
              </label>
              <input
                id="city-state"
                value={form.state}
                onChange={(e) => {
                  setForm({ ...form, state: e.target.value });
                  setErrors({ ...errors, state: undefined });
                }}
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
              {errors.state && <p className="mt-1 text-xs font-semibold text-red-600">{errors.state}</p>}
            </div>

            <div>
              <label htmlFor="city-region" className="mb-1.5 block text-xs font-bold text-slate-700">
                District / Region
              </label>
              <input
                id="city-region"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                placeholder="e.g., YSR Kadapa District"
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="city-hub" className="mb-1.5 block text-xs font-bold text-slate-700">
              Central Bus Hub (Sample) *
            </label>
            <input
              id="city-hub"
              value={form.centralHub}
              onChange={(e) => {
                setForm({ ...form, centralHub: e.target.value });
                setErrors({ ...errors, centralHub: undefined });
              }}
              placeholder="e.g., Central Bus Stand (Sample)"
              className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {errors.centralHub && (
              <p className="mt-1 text-xs font-semibold text-red-600">{errors.centralHub}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="city-stops" className="mb-1.5 block text-xs font-bold text-slate-700">
                Bus Stops (Sim)
              </label>
              <input
                id="city-stops"
                type="number"
                min="1"
                value={form.busStopsCount}
                onChange={(e) => setForm({ ...form, busStopsCount: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
            </div>
            <div>
              <label htmlFor="city-routes" className="mb-1.5 block text-xs font-bold text-slate-700">
                Active Routes (Sim)
              </label>
              <input
                id="city-routes"
                type="number"
                min="1"
                value={form.activeRoutesCount}
                onChange={(e) => setForm({ ...form, activeRoutesCount: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
            </div>
            <div>
              <label htmlFor="city-status-select" className="mb-1.5 block text-xs font-bold text-slate-700">
                Status
              </label>
              <select
                id="city-status-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="city-notes" className="mb-1.5 block text-xs font-bold text-slate-700">
              Notes
            </label>
            <textarea
              id="city-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional sample description..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              {editingCity ? "Save Changes" : "Create City"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View City Details Modal */}
      <Modal
        isOpen={Boolean(viewingCity)}
        onClose={() => setViewingCity(null)}
        title={viewingCity ? `${viewingCity.name} (${viewingCity.code})` : ""}
        subtitle="Sample City Details · Frontend Demonstration"
      >
        {viewingCity && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-2xl bg-brand-50/70 p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                  Sample City Status
                </p>
                <p className="mt-1 font-extrabold text-ink">{viewingCity.centralHub}</p>
              </div>
              <StatusBadge label={viewingCity.status} dot />
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 p-4">
              <div>
                <dt className="text-xs font-bold text-slate-400">State</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingCity.state}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Region</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingCity.region}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Sample Bus Stops</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingCity.busStopsCount}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Sample Routes</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingCity.activeRoutesCount}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Est. Daily Riders (Sim)</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {Number(viewingCity.estimatedDailyRiders).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Assigned Operators</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {operators.filter((o) => o.cityId === viewingCity.id).length}
                </dd>
              </div>
            </dl>

            <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
              {viewingCity.notes}
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && onDeleteCity(deleteTarget.id, deleteTarget.name)}
        title="Delete Sample City"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name}" (${deleteTarget.code}) from the frontend demo city list?`
            : ""
        }
      />
    </div>
  );
}
