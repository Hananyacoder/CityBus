import { useMemo, useState } from "react";
import { FiEdit2, FiEye, FiPower, FiTrash2, FiUsers } from "react-icons/fi";
import ConfirmDialog from "../../../components/superadmin/ui/ConfirmDialog.jsx";
import DemoBanner from "../../../components/superadmin/ui/DemoBanner.jsx";
import Modal from "../../../components/superadmin/ui/Modal.jsx";
import StatusBadge from "../../../components/superadmin/ui/StatusBadge.jsx";
import TableToolbar from "../../../components/superadmin/ui/TableToolbar.jsx";

const USER_ROLES = ["Super Admin", "Transport Admin", "Driver", "Passenger"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function UserManagementSection({
  users,
  cities,
  onAddUser,
  onUpdateUser,
  onToggleUserStatus,
  onDeleteUser,
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "Passenger",
    city: cities[0]?.name || "Kadapa",
    operator: "—",
    status: "Active",
  });
  const [errors, setErrors] = useState({});

  const [viewingUser, setViewingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchRole = roleFilter === "ALL" || u.role === roleFilter;
      const matchStatus = statusFilter === "ALL" || u.status === statusFilter;
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q);
      return matchRole && matchStatus && matchSearch;
    });
  }, [users, search, roleFilter, statusFilter]);

  const roleCounts = useMemo(
    () => ({
      total: users.length,
      admins: users.filter((u) => u.role === "Super Admin" || u.role === "Transport Admin").length,
      drivers: users.filter((u) => u.role === "Driver").length,
      passengers: users.filter((u) => u.role === "Passenger").length,
    }),
    [users]
  );

  const openAddModal = () => {
    setEditingUser(null);
    setForm({
      name: "",
      email: "",
      role: "Passenger",
      city: cities[0]?.name || "Kadapa",
      operator: "—",
      status: "Active",
    });
    setErrors({});
    setFormOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      city: user.city,
      operator: user.operator || "—",
      status: user.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Demo user label is required.";
    if (!form.email.trim()) nextErrors.email = "Demo email is required.";
    else if (!EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = "Enter a valid demo email format.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (editingUser) {
      onUpdateUser(editingUser.id, form);
    } else {
      onAddUser(form);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <DemoBanner
        title="Platform User Directory (Demo Accounts)"
        message="Shows passengers, drivers, and administrators with role labels and account status. All entries use synthetic demo identities only."
      />

      {/* Quick Role Distribution Pills */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "All Demo Users", count: roleCounts.total },
          { label: "Administrators", count: roleCounts.admins },
          { label: "Sample Drivers", count: roleCounts.drivers },
          { label: "Sample Passengers", count: roleCounts.passengers },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm"
          >
            <p className="text-xs font-bold text-slate-400">{item.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{item.count}</p>
          </div>
        ))}
      </div>

      <TableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search user name, email, role, or city..."
        filters={[
          {
            id: "usr-role",
            label: "Filter by role",
            value: roleFilter,
            onChange: setRoleFilter,
            options: [
              { value: "ALL", label: "All Roles" },
              ...USER_ROLES.map((r) => ({ value: r, label: r })),
            ],
          },
          {
            id: "usr-status",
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
        actionLabel="Add Demo User"
        onAction={openAddModal}
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">User (Demo Label)</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">City</th>
                <th className="px-5 py-3.5">Operator / Scope</th>
                <th className="px-5 py-3.5">Account Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    No demo users match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="transition hover:bg-brand-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                          <FiUsers size={16} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-extrabold text-ink">{user.name}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge label={user.role} />
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-700">{user.city}</td>
                    <td className="px-5 py-4 text-xs font-medium text-slate-600">{user.operator}</td>
                    <td className="px-5 py-4">
                      <StatusBadge label={user.status} dot />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingUser(user)}
                          title="View user details"
                          aria-label={`View ${user.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <FiEye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          title="Edit user"
                          aria-label={`Edit ${user.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <FiEdit2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleUserStatus(user.id)}
                          title={user.status === "Active" ? "Deactivate user" : "Activate user"}
                          aria-label={`${user.status === "Active" ? "Deactivate" : "Activate"} ${user.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                        >
                          <FiPower size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(user)}
                          title="Delete demo user"
                          aria-label={`Delete ${user.name}`}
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

      {/* Add / Edit User Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUser ? "Edit Demo User" : "Add Demo User"}
        subtitle="Synthetic demo user — do not enter real personal details."
      >
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="usr-name" className="mb-1.5 block text-xs font-bold text-slate-700">
              Display Label *
            </label>
            <input
              id="usr-name"
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: undefined });
              }}
              placeholder="e.g., Sample Passenger 05"
              className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {errors.name && <p className="mt-1 text-xs font-semibold text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="usr-email" className="mb-1.5 block text-xs font-bold text-slate-700">
              Demo Email *
            </label>
            <input
              id="usr-email"
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                setErrors({ ...errors, email: undefined });
              }}
              placeholder="sample.user@citybus.example"
              className="min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            {errors.email && <p className="mt-1 text-xs font-semibold text-red-600">{errors.email}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="usr-role-sel" className="mb-1.5 block text-xs font-bold text-slate-700">
                Role
              </label>
              <select
                id="usr-role-sel"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="usr-city-sel" className="mb-1.5 block text-xs font-bold text-slate-700">
                City
              </label>
              <select
                id="usr-city-sel"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                <option value="All Cities">All Cities</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="usr-stat-sel" className="mb-1.5 block text-xs font-bold text-slate-700">
                Status
              </label>
              <select
                id="usr-stat-sel"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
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
              {editingUser ? "Save Changes" : "Add User"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View User Details Modal */}
      <Modal
        isOpen={Boolean(viewingUser)}
        onClose={() => setViewingUser(null)}
        title={viewingUser ? viewingUser.name : ""}
        subtitle="Demo Account Details"
      >
        {viewingUser && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-2xl bg-brand-50/70 p-4">
              <StatusBadge label={viewingUser.role} />
              <StatusBadge label={viewingUser.status} dot />
            </div>
            <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 p-4">
              <div>
                <dt className="text-xs font-bold text-slate-400">Demo Email</dt>
                <dd className="mt-0.5 break-all font-semibold text-ink">{viewingUser.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">City</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingUser.city}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Assigned Operator</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingUser.operator}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-400">Created (Demo)</dt>
                <dd className="mt-0.5 font-semibold text-ink">{viewingUser.joinedAt}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && onDeleteUser(deleteTarget.id, deleteTarget.name)}
        title="Delete Demo User"
        message={
          deleteTarget
            ? `Remove demo account "${deleteTarget.name}" (${deleteTarget.role})?`
            : ""
        }
      />
    </div>
  );
}
