export default function FormField({
  label,
  id,
  name = id,
  type = "text",
  placeholder,
  autoComplete,
  required = false,
  error,
  ...props
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:ring-4 focus:ring-brand-100 ${
          error ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-brand-500"
        }`}
        {...props}
      />
      {error && <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
