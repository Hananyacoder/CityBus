import { useMemo, useState } from "react";
import { FiBriefcase, FiEdit2, FiEye, FiMapPin, FiPower, FiTrash2 } from "react-icons/fi";
import ConfirmDialog from "../../../components/superadmin/ui/ConfirmDialog.jsx";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import Modal from "../../../components/superadmin/ui/Modal.jsx";
import StatusBadge from "../../../components/superadmin/ui/StatusBadge.jsx";
import TableToolbar from "../../../components/superadmin/ui/TableToolbar.jsx";
import { OPERATOR_CATEGORIES } from "../../../data/superAdminDemoData.js";

export default function OperatorManagementSection({
  operators,
  cities,
  onAddOperator,
  onUpdateOperator,
  onToggleOperatorStatus,
  onDeleteOperator,
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [editingOp, setEditingOp] = useState(null);
  const [form, setForm] = useState({
    name: "",
    category: "APSRTC",
    cityId: cities[0]?.id || "",
    fleetCount: "10",
    activeRoutes: "3",
    contactCode: "",
    status: "Active",
    notes: "",
  });
  const [errors, setErrors] = useState({});

  const [viewingOp, setViewingOp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredOperators = useMemo(() => {
    const q = search.trim().toLowerCase();
    return operators.filter((op) => {
      const matchCat = categoryFilter === "ALL" || op.category === categoryFilter;
      const matchCity = cityFilter === "ALL" || op.cityId === cityFilter;
      const matchStatus = statusFilter === "ALL" || op.status === statusFilter;
      const matchSearch =
        !q ||
        op.name.toLowerCase().includes(q) ||
        op.cityName.toLowerCase().includes(q) ||
        op.category.toLowerCase().includes(q) ||
        op.contactCode.toLowerCase().includes(q);
      return matchCat && matchCity && matchStatus && matchSearch;
    });
  }, [operators, search, categoryFilter, cityFilter, statusFilter]);

  const openAddModal = () => {
    setEditingOp(null);
    setForm({
      name: "",
      category: "APSRTC",
      cityId: cities[0]?.id || "",
      fleetCount: "10",
      activeRoutes: "3",
      contactCode: "",
      status: "Active",
      notes: "",
    });
    setErrors({});
    setFormOpen(true);
  };

  const openEditModal = (op) => {
    setEditingOp(op);
    setForm({
      name: op.name,
      category: op.category,
      cityId: op.cityId,
      fleetCount: String(op.fleetCount),
      activeRoutes: String(op.activeRoutes),
      contactCode: op.contactCode,
      status: op.status,
      notes: op.notes || "",
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Operator label is required.";
    if (!form.category) nextErrors.category = "Select an operator category.";
    if (!form.cityId) nextErrors.cityId = "Assign the operator to a city.";
    if (Number(form.fleetCount) < 1) nextErrors.fleetCount = "Enter at least 1 sample bus.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (editingOp) {
      onUpdateOperator(editingOp.id, form);
    } else {
      onAddOperator(form);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <DemoBanner
        title="Sample Transport Operator Categories"
        message="Uses APSRTC and Private Operator as sample categories only. No official operator records are invented or connected."
      />

      <TableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search operator label, code, or city..."
        filters={[
          {
            id: "op-cat",
            label: "Filter by category",
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              { value: "ALL", label: "All Categories" },
              ...OPERATOR_CATEGORIES.map((c) => ({ value: c, label: c })),
            ],
          },
          {
            id: "op-city",
            label: "Filter by city",
            value: cityFilter,
            onChange: setCityFilter,
            options: [
              { value: "ALL", label: "All Cities" },
              ...cities.map((c) => ({ value: c.id, label: c.name })),
            ],
          },
          {
            id: "op-status",
            label: "Filter by status",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: "ALL", label: "All Statuses" },
              { value: "Active", label: "Active" },
              { value: "Inactive", label: "Inactive" },
            ],
          },
        ]}
        actionLabel="Add Operator"
        onAction={openAddModal}
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Operator (Sample Record)</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Assigned City</th>
                <th className="px-5 py-3.5">Fleet / Routes (Sim)</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOperators.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    No transport operators match your filters.
                  </td>
                </tr>
              ) : (
                filteredOperators.map((op) => (
                  <tr key={op.id} className="transition hover:bg-brand-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                          <FiBriefcase size={16} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-extrabold text-ink">{op.name}</p>
                          <p className="font-mono text-xs text-slate-400">{op.contactCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge label={op.category} />
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                        <FiMapPin size={14} className="text-brand-600" aria-hidden="true" />
                        {op.cityName}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {op.fleetCount} buses · {op.activeRoutes} routes
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge label={op.status} dot />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingOp(op)}
                          title="View operator details"
                          aria-label={`View ${op.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <FiEye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(op)}
                          title="Edit or reassign city"
                          aria-label={`Edit ${op.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <FiEdit2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleOperatorStatus(op.id)}
                          title={op.status === "Active" ? "Deactivate operator" : "Activate operator"}
                          aria-label={`${op.status === "Active" ? "Deactivate" : "Activate"} ${op.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                        >
                          <FiPower size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(op)}
                          title="Delete operator"
                          aria-label={`Delete ${op.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Operator Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingOp ? "Edit Transport Operator" : "Add Sample Transport Operator"}
        subtitle="Use APSRTC or Private Operator as sample categories."
      >
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="op-name" className="mb-1.5 block text-xs font-bold text-slate-700">
              Sample Operator Name *
            </label>
            <input
              id="op-name"
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: undefined });
              }}
              placeholder="e.g., Private Operator — Kadapa East Sample"
              className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {errors.name && <p className="mt-1 text-xs font-semibold text-red-600">{errors.name}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="op-category" className="mb-1.5 block text-xs font-bold text-slate-700">
                Sample Category *
              </label>
              <select
                id="op-category"
                value={form.category}
                onChange={(e) => {
                  setForm({ ...form, category: e.target.value });
                  setErrors({ ...errors, category: undefined });
                }}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                {OPERATOR_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs font-semibold text-red-600">{errors.category}</p>
              )}
            </div>

            <div>
              <label htmlFor="op-city-select" className="mb-1.5 block text-xs font-bold text-slate-700">
                Assign to City *
              </label>
              <select
                id="op-city-select"
                value={form.cityId}
                onChange={(e) => {
                  setForm({ ...form, cityId: e.target.value });
                  setErrors({ ...errors, cityId: undefined });
                }}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                <option value="">Select city</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.status})
                  </option>
                ))}
              </select>
              {errors.cityId && (
                <p className="mt-1 text-xs font-semibold text-red-600">{errors.cityId}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="op-fleet" className="mb-1.5 block text-xs font-bold text-slate-700">
                Sample Fleet *
              </label>
              <input
                id="op-fleet"
                type="number"
                min="1"
                value={form.fleetCount}
                onChange={(e) => {
                  setForm({ ...form, fleetCount: e.target.value });
                  setErrors({ ...errors, fleetCount: undefined });
                }}
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
              {errors.fleetCount && (
                <p className="mt-1 text-xs font-semibold text-red-600">{errors.fleetCount}</p>
              )}
            </div>

            <div>
              <label htmlFor="op-routes" className="mb-1.5 block text-xs font-bold text-slate-700">
                Sample Routes
              </label>
              <input
                id="op-routes"
                type="number"
                min="1"
                value={form.activeRoutes}
                onChange={(e) => setForm({ ...form, activeRoutes: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
            </div>

            <div>
              <label htmlFor="op-status-select" className="mb-1.5 block text-xs font-bold text-slate-700">
                Status
              </label>
              <select
                id="op-status-select"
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
            <label htmlFor="op-notes" className="mb-1.5 block text-xs font-bold text-slate-700">
              Notes
            </label>
            <textarea
              id="op-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Sample category details..."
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
              {editingOp ? "Save Changes" : "Create Operator"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Operator Details Modal */}
      <Modal
        isOpen={Boolean(viewingOp)}
        onClose={() => setViewingOp(null)}
        title={viewingOp ? viewingOp.name : ""}
        subtitle="Sample Category Operator Details"
      >
        {viewingOp && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-2xl bg-brand-50/70 p-4">
              <div className="space-y-1">
                <StatusBadge label={viewingOp.category} />
                <p className="font-mono text-xs text-slate-500">{viewingOp.contactCode}</p>
              </div>
              <StatusBadge label={viewingOp.status} dot />
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 p-4">
              <div>
                <dt className="text-xs font-bold text-slate-400">Assigned City</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingOp.cityName}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Record Type</dt>
                <dd className="mt-0.5 font-semibold text-ink">Sample Category Only</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Simulated Buses</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingOp.fleetCount}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Simulated Routes</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingOp.activeRoutes}</dd>
              </div>
            </dl>

            <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
              {viewingOp.notes}
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && onDeleteOperator(deleteTarget.id, deleteTarget.name)}
        title="Delete Sample Operator"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from the demo operator registry?`
            : ""
        }
      />
    </div>
  );
}
