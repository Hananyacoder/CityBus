import { useEffect } from "react";
import { FiCheckCircle, FiInfo, FiX } from "react-icons/fi";

export default function ToastMessage({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isInfo = toast.type === "info";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-sm ${
        isInfo
          ? "border-brand-200 bg-brand-50 text-brand-900"
          : "border-emerald-200 bg-emerald-50 text-emerald-900"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isInfo ? (
          <FiInfo className="shrink-0 text-brand-600" size={18} aria-hidden="true" />
        ) : (
          <FiCheckCircle className="shrink-0 text-emerald-600" size={18} aria-hidden="true" />
        )}
        <span>{toast.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss confirmation message"
        className="rounded-lg p-1 text-slate-500 transition hover:bg-white/60 hover:text-ink"
      >
        <FiX size={16} />
      </button>
    </div>
  );
}
