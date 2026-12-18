import { useMemo, useState } from "react";
import { FiEdit2, FiEye, FiPhone, FiPlus, FiTruck, FiUsers } from "react-icons/fi";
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

const EMPTY_DRIVER_FORM = {
  name: "",
  licenseNumber: "",
  phone: "",
  operatorType: "APSRTC",
  operatorName: "APSRTC Kadapa Depot",
  assignedBusId: "",
  status: "Available",
  experienceYears: 3,
};

function driverStatusVariant(status) {
  if (status === "On Duty") return "emerald";
  if (status === "Available") return "brand";
  return "slate";
}

export default function DriverManagementPage() {
  const { operators, buses, drivers, addDriver, updateDriver } = useAdminPortal();

  const [search, setSearch] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewingDriver, setViewingDriver] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [form, setForm] = useState(EMPTY_DRIVER_FORM);

  const [assigningDriver, setAssigningDriver] = useState(null);
  const [selectedBusId, setSelectedBusId] = useState("");

  const filteredDrivers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drivers.filter((drv) => {
      if (operatorFilter !== "All" && drv.operatorType !== operatorFilter) return false;
      if (statusFilter !== "All" && drv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        drv.name.toLowerCase().includes(q) ||
        drv.licenseNumber.toLowerCase().includes(q) ||
        drv.operatorName.toLowerCase().includes(q)
      );
    });
  }, [drivers, search, operatorFilter, statusFilter]);

  function openAddModal() {
    setEditingDriver(null);
    setForm(EMPTY_DRIVER_FORM);
    setFormModalOpen(true);
  }

  function openEditModal(driver) {
    setEditingDriver(driver);
    setForm({
      name: driver.name,
      licenseNumber: driver.licenseNumber,
      phone: driver.phone,
      operatorType: driver.operatorType,
      operatorName: driver.operatorName,
      assignedBusId: driver.assignedBusId,
      status: driver.status,
      experienceYears: driver.experienceYears,
    });
    setFormModalOpen(true);
  }

  function openAssignBusModal(driver) {
    setAssigningDriver(driver);
    setSelectedBusId(driver.assignedBusId || "");
  }

  function handleOperatorTypeChange(nextType) {
    const firstMatching = operators.find((op) => op.type === nextType);
    setForm((prev) => ({
      ...prev,
      operatorType: nextType,
      operatorName: firstMatching ? firstMatching.name : "",
    }));
  }

  function handleSaveDriver(event) {
    event.preventDefault();
    const payload = {
      ...form,
      name: form.name.trim(),
      licenseNumber: form.licenseNumber.trim(),
      phone: form.phone.trim(),
      experienceYears: Number(form.experienceYears) || 1,
    };
    if (!payload.name || !payload.licenseNumber) return;

    if (editingDriver) {
      updateDriver(editingDriver.id, payload);
    } else {
      addDriver(payload);
    }
    setFormModalOpen(false);
  }

  function handleSaveBusAssignment(event) {
    event.preventDefault();
    if (!assigningDriver) return;
    updateDriver(assigningDriver.id, {
      assignedBusId: selectedBusId,
      status: selectedBusId ? "On Duty" : "Available",
    });
    setAssigningDriver(null);
  }

  const availableOperators = operators.filter((op) => op.type === form.operatorType);

  return (
    <div className="space-y-6">
      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search driver name, license, or operator…"
        operatorFilter={operatorFilter}
        onOperatorChange={setOperatorFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={["All", "On Duty", "Available", "Off Duty"]}
        extraAction={
          <Button onClick={openAddModal} className="min-h-11 px-4 py-2 text-xs sm:text-sm">
            <FiPlus size={16} aria-hidden="true" />
            Add Driver
          </Button>
        }
      />

      <Card
        title="Driver Roster"
        subtitle="Add, view, edit drivers and assign buses across APSRTC and private operators."
        badge={<Badge variant="brand">{filteredDrivers.length} Drivers</Badge>}
      >
        {filteredDrivers.length === 0 ? (
          <EmptyState
            icon={FiUsers}
            title="No drivers match your filters"
            description="Adjust the search or add a new sample driver."
            actionLabel="Add sample driver"
            onAction={openAddModal}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredDrivers.map((driver) => {
              const assignedBus = buses.find((b) => b.id === driver.assignedBusId);
              return (
                <article
                  key={driver.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition-shadow hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold text-ink">
                          {driver.name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {driver.licenseNumber}
                        </p>
                      </div>
                      <Badge variant={driverStatusVariant(driver.status)} dot>
                        {driver.status}
                      </Badge>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge variant={driver.operatorType === "APSRTC" ? "brand" : "sky"}>
                        {driver.operatorType}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-600">
                        {driver.operatorName}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 rounded-xl border border-slate-200/70 bg-white p-3 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <FiPhone size={13} className="text-brand-600" aria-hidden="true" />
                        {driver.phone}
                      </p>
                      <p className="flex items-center gap-2">
                        <FiTruck size={13} className="text-brand-600" aria-hidden="true" />
                        Assigned Bus:{" "}
                        <strong className="text-ink">
                          {assignedBus ? `${assignedBus.busNumber} (${assignedBus.registrationNumber})` : "None"}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-3">
                    <button
                      type="button"
                      onClick={() => setViewingDriver(driver)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <FiEye size={13} aria-hidden="true" />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(driver)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <FiEdit2 size={13} aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => openAssignBusModal(driver)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand-600 px-2.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                    >
                      <FiTruck size={13} aria-hidden="true" />
                      Assign Bus
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Card>

      {/* View Driver Modal */}
      <Modal
        isOpen={Boolean(viewingDriver)}
        onClose={() => setViewingDriver(null)}
        title={viewingDriver?.name || "Driver Profile"}
        subtitle="Sample driver details"
        badge={
          viewingDriver && (
            <Badge variant={viewingDriver.operatorType === "APSRTC" ? "brand" : "sky"}>
              {viewingDriver.operatorType}
            </Badge>
          )
        }
      >
        {viewingDriver && (
          <div className="space-y-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-400">License Number</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{viewingDriver.licenseNumber}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-400">Phone</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{viewingDriver.phone}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-400">Operator</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{viewingDriver.operatorName}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-400">Experience</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{viewingDriver.experienceYears} years</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-400">Duty Status</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">{viewingDriver.status}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-bold uppercase text-slate-400">Assigned Bus</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">
                  {buses.find((b) => b.id === viewingDriver.assignedBusId)?.busNumber || "Unassigned"}
                </dd>
              </div>
            </dl>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button variant="secondary" onClick={() => setViewingDriver(null)} className="min-h-10 px-4 py-2">
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Driver Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingDriver ? `Edit Driver — ${editingDriver.name}` : "Add New Driver"}
        subtitle="Sample driver record (local state only)."
      >
        <form onSubmit={handleSaveDriver} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="drv-name" className="mb-1.5 block text-xs font-bold text-slate-600">
                Full Name
              </label>
              <input
                id="drv-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Mahesh Verma"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="drv-license" className="mb-1.5 block text-xs font-bold text-slate-600">
                License Number
              </label>
              <input
                id="drv-license"
                required
                value={form.licenseNumber}
                onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                placeholder="e.g. AP04-2021004510"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="drv-phone" className="mb-1.5 block text-xs font-bold text-slate-600">
                Phone Number
              </label>
              <input
                id="drv-phone"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98480 00000"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="drv-exp" className="mb-1.5 block text-xs font-bold text-slate-600">
                Experience (Years)
              </label>
              <input
                id="drv-exp"
                type="number"
                min="1"
                max="40"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="drv-op-type" className="mb-1.5 block text-xs font-bold text-slate-600">
                Operator Type
              </label>
              <select
                id="drv-op-type"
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
              <label htmlFor="drv-op-name" className="mb-1.5 block text-xs font-bold text-slate-600">
                Operator Name
              </label>
              <select
                id="drv-op-name"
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
              <label htmlFor="drv-bus" className="mb-1.5 block text-xs font-bold text-slate-600">
                Assigned Bus
              </label>
              <select
                id="drv-bus"
                value={form.assignedBusId}
                onChange={(e) => setForm({ ...form, assignedBusId: e.target.value })}
                className={inputClasses}
              >
                <option value="">Unassigned</option>
                {buses.map((bus) => (
                  <option key={bus.id} value={bus.id}>
                    {bus.busNumber} ({bus.operatorType})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="drv-status" className="mb-1.5 block text-xs font-bold text-slate-600">
                Duty Status
              </label>
              <select
                id="drv-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClasses}
              >
                <option value="On Duty">On Duty</option>
                <option value="Available">Available</option>
                <option value="Off Duty">Off Duty</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setFormModalOpen(false)} className="min-h-10 px-4 py-2">
              Cancel
            </Button>
            <Button type="submit" className="min-h-10 px-5 py-2">
              {editingDriver ? "Save Driver" : "Add Driver"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Bus Modal */}
      <Modal
        isOpen={Boolean(assigningDriver)}
        onClose={() => setAssigningDriver(null)}
        title={`Assign Bus — ${assigningDriver?.name || ""}`}
        subtitle="Select a bus from the APSRTC or private fleet."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveBusAssignment} className="space-y-4">
          <div>
            <label htmlFor="assign-bus-select" className="mb-1.5 block text-xs font-bold text-slate-600">
              Select Bus
            </label>
            <select
              id="assign-bus-select"
              value={selectedBusId}
              onChange={(e) => setSelectedBusId(e.target.value)}
              className={inputClasses}
            >
              <option value="">Unassign current bus</option>
              {buses.map((bus) => (
                <option key={bus.id} value={bus.id}>
                  {bus.busNumber} — {bus.operatorName} ({bus.status})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setAssigningDriver(null)} className="min-h-10 px-4 py-2">
              Cancel
            </Button>
            <Button type="submit" className="min-h-10 px-5 py-2">
              Assign Bus
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
