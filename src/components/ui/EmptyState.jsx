import Button from "./Button.jsx";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center ${className}`}
    >
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm">
          <Icon size={22} aria-hidden="true" />
        </span>
      )}
      <h3 className="mt-4 text-base font-extrabold text-ink">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-6 text-slate-500">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction} className="mt-5 min-h-10 px-4 py-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
