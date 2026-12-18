import { useMemo, useState } from "react";
import { FiEdit2, FiLock, FiPower, FiTrash2, FiUserCheck } from "react-icons/fi";
import ConfirmDialog from "../../../components/superadmin/ui/ConfirmDialog.jsx";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import Modal from "../../../components/superadmin/ui/Modal.jsx";
import StatusBadge from "../../../components/superadmin/ui/StatusBadge.jsx";
import TableToolbar from "../../../components/superadmin/ui/TableToolbar.jsx";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function TransportAdminSection({
  transportAdmins,
  operators,
  onAddAdmin,
  onUpdateAdmin,
  onToggleAdminStatus,
  onDeleteAdmin,
}) {
  const [search, setSearch] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    operatorId: operators[0]?.id || "",
    status: "Active",
  });
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredAdmins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transportAdmins.filter((adm) => {
      const matchOp = operatorFilter === "ALL" || adm.operatorId === operatorFilter;
      const matchStatus = statusFilter === "ALL" || adm.status === statusFilter;
      const matchQuery =
        !q ||
        adm.name.toLowerCase().includes(q) ||
        adm.email.toLowerCase().includes(q) ||
        adm.operatorName.toLowerCase().includes(q) ||
        adm.cityName.toLowerCase().includes(q);
      return matchOp && matchStatus && matchQuery;
    });
  }, [transportAdmins, search, operatorFilter, statusFilter]);

  const openAddModal = () => {
    setEditingAdmin(null);
    setForm({
      name: "",
      email: "",
      phone: "+91 90000 00199",
      operatorId: operators[0]?.id || "",
      status: "Active",
    });
    setErrors({});
    setFormOpen(true);
  };

  const openEditModal = (adm) => {
    setEditingAdmin(adm);
    setForm({
      name: adm.name,
      email: adm.email,
      phone: adm.phone,
      operatorId: adm.operatorId,
      status: adm.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Demo admin name is required.";
    if (!form.email.trim()) nextErrors.email = "Demo email is required.";
    else if (!EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = "Enter a valid demo email format (e.g., admin.demo@citybus.example).";
    }
    if (!form.operatorId) nextErrors.operatorId = "Assign a transport operator.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (editingAdmin) {
      onUpdateAdmin(editingAdmin.id, form);
    } else {
      onAddAdmin(form);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <DemoBanner
        title="Scoped Transport Admin Governance (Demo)"
        message="Transport Admin accounts created here use synthetic placeholder details and are strictly scoped to their assigned operator and city. They cannot access Super Admin features."
      />

      <TableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search demo admin, email, or operator..."
        filters={[
          {
            id: "adm-operator",
            label: "Filter by operator",
            value: operatorFilter,
            onChange: setOperatorFilter,
            options: [
              { value: "ALL", label: "All Operators" },
              ...operators.map((op) => ({ value: op.id, label: op.name })),
            ],
          },
          {
            id: "adm-status",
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
        actionLabel="Create Transport Admin"
        onAction={openAddModal}
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Transport Admin (Demo)</th>
                <th className="px-5 py-3.5">Assigned Operator</th>
                <th className="px-5 py-3.5">Scoped City</th>
                <th className="px-5 py-3.5">Security Scope</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    No demo transport admins match your filters.
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((adm) => (
                  <tr key={adm.id} className="transition hover:bg-brand-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                          <FiUserCheck size={16} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-extrabold text-ink">{adm.name}</p>
                          <p className="text-xs text-slate-500">{adm.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-700">{adm.operatorName}</td>
                    <td className="px-5 py-4 font-semibold text-ink">{adm.cityName}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        <FiLock size={12} aria-hidden="true" />
                        {adm.accessScope}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge label={adm.status} dot />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(adm)}
                          title="Edit admin & operator assignment"
                          aria-label={`Edit ${adm.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <FiEdit2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleAdminStatus(adm.id)}
                          title={adm.status === "Active" ? "Deactivate account" : "Activate account"}
                          aria-label={`${adm.status === "Active" ? "Deactivate" : "Activate"} ${adm.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                        >
                          <FiPower size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(adm)}
                          title="Delete demo admin"
                          aria-label={`Delete ${adm.name}`}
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

      {/* Add / Edit Transport Admin Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingAdmin ? "Edit Transport Admin (Demo)" : "Create Demo Transport Admin"}
        subtitle="Use synthetic demo labels only — do not enter real personal data."
      >
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="tadm-name" className="mb-1.5 block text-xs font-bold text-slate-700">
              Admin Display Label *
            </label>
            <input
              id="tadm-name"
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: undefined });
              }}
              placeholder="e.g., Demo Transport Admin 04"
              className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {errors.name && <p className="mt-1 text-xs font-semibold text-red-600">{errors.name}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tadm-email" className="mb-1.5 block text-xs font-bold text-slate-700">
                Demo Email *
              </label>
              <input
                id="tadm-email"
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setErrors({ ...errors, email: undefined });
                }}
                placeholder="tadmin.demo@citybus.example"
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-semibold text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="tadm-phone" className="mb-1.5 block text-xs font-bold text-slate-700">
                Demo Contact Number
              </label>
              <input
                id="tadm-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 90000 00199"
                className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tadm-operator" className="mb-1.5 block text-xs font-bold text-slate-700">
                Assign to Transport Operator *
              </label>
              <select
                id="tadm-operator"
                value={form.operatorId}
                onChange={(e) => {
                  setForm({ ...form, operatorId: e.target.value });
                  setErrors({ ...errors, operatorId: undefined });
                }}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                <option value="">Select operator</option>
                {operators.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.name} ({op.cityName})
                  </option>
                ))}
              </select>
              {errors.operatorId && (
                <p className="mt-1 text-xs font-semibold text-red-600">{errors.operatorId}</p>
              )}
            </div>

            <div>
              <label htmlFor="tadm-status" className="mb-1.5 block text-xs font-bold text-slate-700">
                Account Status
              </label>
              <select
                id="tadm-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-brand-100 bg-brand-50/70 p-3 text-xs text-brand-900">
            <strong>Security Boundary:</strong> This account will only be permitted to manage fleets
            and trips under the assigned operator and city.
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
              {editingAdmin ? "Save Changes" : "Create Account"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && onDeleteAdmin(deleteTarget.id, deleteTarget.name)}
        title="Delete Demo Transport Admin"
        message={
          deleteTarget
            ? `Remove demo Transport Admin account "${deleteTarget.name}"?`
            : ""
        }
      />
    </div>
  );
}
