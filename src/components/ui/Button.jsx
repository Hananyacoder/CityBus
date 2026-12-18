import { Link } from "react-router-dom";

export default function Button({
  children,
  to,
  variant = "primary",
  type = "button",
  className = "",
  ...props
}) {
  const classes = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
    variant === "secondary"
      ? "border border-slate-200 bg-white text-ink hover:border-brand-200 hover:bg-brand-50"
      : "bg-brand-600 text-white hover:bg-brand-700"
  } ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
