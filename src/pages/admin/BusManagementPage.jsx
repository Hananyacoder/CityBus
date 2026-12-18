import { useMemo, useState } from "react";
import { FiEdit2, FiPlus, FiPower, FiTrash2, FiTruck, FiUserCheck } from "react-icons/fi";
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

const EMPTY_BUS_FORM = {
  busNumber: "",
  registrationNumber: "",
  operatorType: "APSRTC",
  operatorName: "APSRTC Kadapa Depot",
  routeId: "",
  driverId: "",
  capacity: 48,
  status: "Active",
};

function statusVariant(status) {
  if (status === "Active") return "emerald";
  if (status === "Maintenance") return "amber";
  return "slate";
}

export default function BusManagementPage() {
  const {
    operators,
    buses,
    drivers,
    routes,
    addBus,
    updateBus,
    toggleBusActiveStatus,
    deleteBus,
  } = useAdminPortal();

  const [search, setSearch] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [form, setForm] = useState(EMPTY_BUS_FORM);

  const [assigningBus, setAssigningBus] = useState(null);
  const [assignForm, setAssignForm] = useState({
    operatorType: "APSRTC",
    operatorName: "",
    driverId: "",
  });

  const [deletingBus, setDeletingBus] = useState(null);

  const filteredBuses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buses.filter((bus) => {
      if (operatorFilter !== "All" && bus.operatorType !== operatorFilter) return false;
      if (statusFilter !== "All" && bus.status !== statusFilter) return false;
      if (!q) return true;
      return (
        bus.busNumber.toLowerCase().includes(q) ||
        bus.registrationNumber.toLowerCase().includes(q) ||
        bus.operatorName.toLowerCase().includes(q)
      );
    });
  }, [buses, search, operatorFilter, statusFilter]);

  function openAddModal() {
    setEditingBus(null);
    setForm({
      ...EMPTY_BUS_FORM,
      routeId: routes[0]?.id || "",
    });
    setFormModalOpen(true);
  }

  function openEditModal(bus) {
    setEditingBus(bus);
    setForm({
      busNumber: bus.busNumber,
      registrationNumber: bus.registrationNumber,
      operatorType: bus.operatorType,
      operatorName: bus.operatorName,
      routeId: bus.routeId,
      driverId: bus.driverId,
      capacity: bus.capacity,
      status: bus.status,
    });
    setFormModalOpen(true);
  }

  function openAssignModal(bus) {
    setAssigningBus(bus);
    setAssignForm({
      operatorType: bus.operatorType,
      operatorName: bus.operatorName,
      driverId: bus.driverId || "",
    });
  }

  function handleOperatorTypeChange(nextType, setter) {
    const firstMatching = operators.find((op) => op.type === nextType);
    setter((prev) => ({
      ...prev,
      operatorType: nextType,
      operatorName: firstMatching ? firstMatching.name : "",
    }));
  }

  function handleSaveBus(event) {
    event.preventDefault();
    const payload = {
      ...form,
      busNumber: form.busNumber.trim(),
      registrationNumber: form.registrationNumber.trim(),
      capacity: Number(form.capacity) || 40,
    };
    if (!payload.busNumber || !payload.registrationNumber) return;

    if (editingBus) {
      updateBus(editingBus.id, payload);
    } else {
      addBus(payload);
    }
    setFormModalOpen(false);
  }

  function handleSaveAssign(event) {
    event.preventDefault();
    if (!assigningBus) return;
    updateBus(assigningBus.id, {
      operatorType: assignForm.operatorType,
      operatorName: assignForm.operatorName,
      driverId: assignForm.driverId,
    });
    setAssigningBus(null);
  }

  function confirmDeleteBus() {
    if (!deletingBus) return;
    deleteBus(deletingBus.id);
    setDeletingBus(null);
  }

  const availableFormOperators = operators.filter((op) => op.type === form.operatorType);
  const availableAssignOperators = operators.filter(
    (op) => op.type === assignForm.operatorType
  );

  return (
    <div className="space-y-6">
      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by bus number, registration, or operator…"
        operatorFilter={operatorFilter}
        onOperatorChange={setOperatorFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={["All", "Active", "Maintenance", "Inactive"]}
        extraAction={
          <Button onClick={openAddModal} className="min-h-11 px-4 py-2 text-xs sm:text-sm">
            <FiPlus size={16} aria-hidden="true" />
            Add Bus
          </Button>
        }
      />

      <Card
        title="Fleet Directory"
        subtitle="Add, edit, deactivate/delete buses, and assign APSRTC or private operators and drivers."
        badge={<Badge variant="brand">{filteredBuses.length} Buses</Badge>}
      >
        {filteredBuses.length === 0 ? (
          <EmptyState
            icon={FiTruck}
            title="No buses match your filters"
            description="Adjust your search or add a new sample bus to the fleet."
            actionLabel="Add sample bus"
            onAction={openAddModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-3">Bus &amp; Reg.</th>
                  <th className="pb-3 pr-3">Operator</th>
                  <th className="pb-3 pr-3">Assigned Route</th>
                  <th className="pb-3 pr-3">Assigned Driver</th>
                  <th className="pb-3 pr-3">Capacity</th>
                  <th className="pb-3 pr-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBuses.map((bus) => {
                  const route = routes.find((r) => r.id === bus.routeId);
                  const driver = drivers.find((d) => d.id === bus.driverId);

                  return (
                    <tr key={bus.id} className="align-middle">
                      <td className="py-3.5 pr-3">
                        <p className="font-extrabold text-ink">{bus.busNumber}</p>
                        <p className="text-xs text-slate-500">{bus.registrationNumber}</p>
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="flex flex-col items-start gap-1">
                          <Badge variant={bus.operatorType === "APSRTC" ? "brand" : "sky"}>
                            {bus.operatorType}
                          </Badge>
                          <span className="text-xs font-semibold text-slate-700">
                            {bus.operatorName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3 text-xs font-semibold text-slate-700">
                        {route ? `${route.code} — ${route.name}` : "Unassigned"}
                      </td>
                      <td className="py-3.5 pr-3 text-xs font-semibold text-slate-700">
                        {driver ? driver.name : <span className="text-slate-400">Unassigned</span>}
                      </td>
                      <td className="py-3.5 pr-3 text-xs font-bold text-slate-600">
                        {bus.capacity} seats
                      </td>
                      <td className="py-3.5 pr-3">
                        <Badge variant={statusVariant(bus.status)} dot>
                          {bus.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openAssignModal(bus)}
                            title="Assign operator & driver"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                          >
                            <FiUserCheck size={13} aria-hidden="true" />
                            Assign
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(bus)}
                            title="Edit bus"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                          >
                            <FiEdit2 size={13} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleBusActiveStatus(bus.id)}
                            title={bus.status === "Inactive" ? "Activate bus" : "Deactivate bus"}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-amber-700 transition-colors hover:border-amber-200 hover:bg-amber-50"
                          >
                            <FiPower size={13} aria-hidden="true" />
                            {bus.status === "Inactive" ? "Activate" : "Deactivate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingBus(bus)}
                            aria-label={`Delete bus ${bus.busNumber}`}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Bus Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingBus ? `Edit Bus ${editingBus.busNumber}` : "Add New Bus"}
        subtitle="Sample fleet record (updates local preview state only)."
        badge={<Badge variant="amber">Sample Form</Badge>}
      >
        <form onSubmit={handleSaveBus} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bus-number" className="mb-1.5 block text-xs font-bold text-slate-600">
                Bus Number
              </label>
              <input
                id="bus-number"
                required
                value={form.busNumber}
                onChange={(e) => setForm({ ...form, busNumber: e.target.value })}
                placeholder="e.g. CB-801"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="bus-reg" className="mb-1.5 block text-xs font-bold text-slate-600">
                Registration Number
              </label>
              <input
                id="bus-reg"
                required
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                placeholder="e.g. AP-04-Z-8012"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bus-op-type" className="mb-1.5 block text-xs font-bold text-slate-600">
                Operator Type
              </label>
              <select
                id="bus-op-type"
                value={form.operatorType}
                onChange={(e) => handleOperatorTypeChange(e.target.value, setForm)}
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
              <label htmlFor="bus-op-name" className="mb-1.5 block text-xs font-bold text-slate-600">
                Operator Name
              </label>
              <select
                id="bus-op-name"
                value={form.operatorName}
                onChange={(e) => setForm({ ...form, operatorName: e.target.value })}
                className={inputClasses}
              >
                {availableFormOperators.map((op) => (
                  <option key={op.id} value={op.name}>
                    {op.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bus-route" className="mb-1.5 block text-xs font-bold text-slate-600">
                Assigned Route
              </label>
              <select
                id="bus-route"
                value={form.routeId}
                onChange={(e) => setForm({ ...form, routeId: e.target.value })}
                className={inputClasses}
              >
                <option value="">Unassigned</option>
                {routes.map((route) => (
                  <option key={route.id} value={route.id}>
                    {route.code} — {route.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bus-driver" className="mb-1.5 block text-xs font-bold text-slate-600">
                Assigned Driver
              </label>
              <select
                id="bus-driver"
                value={form.driverId}
                onChange={(e) => setForm({ ...form, driverId: e.target.value })}
                className={inputClasses}
              >
                <option value="">Unassigned</option>
                {drivers.map((drv) => (
                  <option key={drv.id} value={drv.id}>
                    {drv.name} ({drv.operatorType})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bus-capacity" className="mb-1.5 block text-xs font-bold text-slate-600">
                Seating Capacity
              </label>
              <input
                id="bus-capacity"
                type="number"
                min="12"
                max="80"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="bus-status" className="mb-1.5 block text-xs font-bold text-slate-600">
                Status
              </label>
              <select
                id="bus-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClasses}
              >
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setFormModalOpen(false)} className="min-h-10 px-4 py-2">
              Cancel
            </Button>
            <Button type="submit" className="min-h-10 px-5 py-2">
              {editingBus ? "Save Changes" : "Add Bus"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Operator & Driver Modal */}
      <Modal
        isOpen={Boolean(assigningBus)}
        onClose={() => setAssigningBus(null)}
        title={`Assign Operator & Driver — ${assigningBus?.busNumber || ""}`}
        subtitle="Update the APSRTC/Private operator and assigned driver for this bus."
      >
        <form onSubmit={handleSaveAssign} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="assign-op-type" className="mb-1.5 block text-xs font-bold text-slate-600">
                Operator Type
              </label>
              <select
                id="assign-op-type"
                value={assignForm.operatorType}
                onChange={(e) => handleOperatorTypeChange(e.target.value, setAssignForm)}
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
              <label htmlFor="assign-op-name" className="mb-1.5 block text-xs font-bold text-slate-600">
                Assign Operator
              </label>
              <select
                id="assign-op-name"
                value={assignForm.operatorName}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, operatorName: e.target.value })
                }
                className={inputClasses}
              >
                {availableAssignOperators.map((op) => (
                  <option key={op.id} value={op.name}>
                    {op.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="assign-driver" className="mb-1.5 block text-xs font-bold text-slate-600">
              Assign Driver
            </label>
            <select
              id="assign-driver"
              value={assignForm.driverId}
              onChange={(e) => setAssignForm({ ...assignForm, driverId: e.target.value })}
              className={inputClasses}
            >
              <option value="">Unassigned</option>
              {drivers.map((drv) => (
                <option key={drv.id} value={drv.id}>
                  {drv.name} ({drv.operatorType} — {drv.operatorName})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setAssigningBus(null)} className="min-h-10 px-4 py-2">
              Cancel
            </Button>
            <Button type="submit" className="min-h-10 px-5 py-2">
              Save Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingBus)}
        onClose={() => setDeletingBus(null)}
        title="Remove Sample Bus?"
        subtitle={`Remove ${deletingBus?.busNumber} (${deletingBus?.registrationNumber}) from the local sample fleet?`}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600">
          You can also deactivate a bus instead if you want to keep its fleet history.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeletingBus(null)} className="min-h-10 px-4 py-2">
            Cancel
          </Button>
          <button
            type="button"
            onClick={confirmDeleteBus}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-red-700"
          >
            Delete Bus
          </button>
        </div>
      </Modal>
    </div>
  );
}
