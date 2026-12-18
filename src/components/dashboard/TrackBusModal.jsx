import { useEffect } from "react";
import { FiCheckCircle, FiClock, FiMapPin, FiNavigation, FiX } from "react-icons/fi";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";

export default function TrackBusModal({ bus, onClose }) {
  useEffect(() => {
    if (!bus) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [bus, onClose]);

  if (!bus) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-bus-modal-title"
    >
      <div
        className="fixed inset-0 bg-ink/45 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="amber">Demo Tracking Preview</Badge>
              <Badge variant="brand">{bus.routeCode}</Badge>
            </div>
            <h2
              id="track-bus-modal-title"
              className="mt-2 text-xl font-extrabold text-ink"
            >
              Bus {bus.busNumber} — {bus.operator}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {bus.startingPoint} to {bus.destination} • {bus.vehicleCode}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bus tracking modal"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-ink"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Status summary banner */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-50/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
              <FiNavigation size={16} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold text-brand-700">
                Trip Status: {bus.tripStatus}
              </p>
              <p className="text-xs text-slate-600">{bus.eta}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <FiClock size={13} aria-hidden="true" />
            {bus.frequency}
          </span>
        </div>

        {/* Route stop timeline */}
        <div className="mt-5">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-400">
            Sample Route Stops Timeline
          </h3>
          <ol className="mt-3 space-y-3">
            {bus.stops.map((stop, index) => {
              const isPassed = index < bus.currentStopIndex;
              const isCurrent = index === bus.currentStopIndex;

              return (
                <li
                  key={stop.name}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                    isCurrent
                      ? "border-brand-200 bg-brand-50/70"
                      : "border-slate-100 bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                        isCurrent
                          ? "bg-brand-600 text-white"
                          : isPassed
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {isPassed ? (
                        <FiCheckCircle size={14} aria-hidden="true" />
                      ) : (
                        <FiMapPin size={13} aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{stop.name}</p>
                      {isCurrent && (
                        <p className="text-[11px] font-bold text-brand-700">
                          Current Demo Position
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {stop.time}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-400">
            Simulated tracking view. Live GPS telemetry is not connected yet.
          </p>
          <Button variant="secondary" onClick={onClose} className="min-h-10 px-4 py-2">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
