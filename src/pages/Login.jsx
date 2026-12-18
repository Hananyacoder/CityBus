import { useState } from "react";
import { FiLoader, FiShield } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout.jsx";
import FormField from "../components/ui/FormField.jsx";
import PasswordField from "../components/ui/PasswordField.jsx";
import { useSuperAdmin } from "../context/SuperAdminContext.jsx";

const roles = [
  { value: "passenger", label: "Passenger" },
  { value: "driver", label: "Driver" },
  { value: "transport_admin", label: "Transport Admin" },
  { value: "super_admin", label: "Super Admin" },
];

const identifierPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s().-]+$/;

export default function Login() {
  const navigate = useNavigate();
  const { loginAsRole, showToast } = useSuperAdmin();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("passenger");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function showResetNotice() {
    setNotice("Password recovery is not available in this frontend preview.");
    setErrors({});
  }

  function handleDemoSuperAdminAccess() {
    loginAsRole("super_admin");
    showToast("Signed into Super Admin demo session.");
    navigate("/super-admin");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const trimmedIdentifier = identifier.trim();
    const digitCount = trimmedIdentifier.replace(/\D/g, "").length;
    const isEmail = identifierPattern.test(trimmedIdentifier);
    const isPhone = phonePattern.test(trimmedIdentifier) && digitCount >= 7 && digitCount <= 15;

    if (!trimmedIdentifier) nextErrors.identifier = "Enter your email address or phone number.";
    else if (!isEmail && !isPhone) nextErrors.identifier = "Enter a valid email address or phone number.";
    if (!password) nextErrors.password = "Enter your password.";
    if (!role) nextErrors.role = "Choose an account role.";

    setErrors(nextErrors);
    setNotice("");
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      loginAsRole(role, trimmedIdentifier);
      if (role === "super_admin") {
        showToast("Demo Super Admin session started.");
        navigate("/super-admin");
        return;
      }
      setNotice(
        `Frontend demo session active as ${roles.find((r) => r.value === role)?.label}. Backend authentication is not connected, and Super Admin features remain restricted for this role.`
      );
    }, 350);
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to CityBus"
      description="Choose your account type and enter your sign-in details."
      footerText="New to CityBus?"
      footerLink="/register"
      footerLabel="Create an account"
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="role" className="block text-sm font-semibold text-slate-700">I am a</label>
          <select
            id="role"
            name="role"
            value={role}
            onChange={(event) => { setRole(event.target.value); setErrors((current) => ({ ...current, role: undefined })); }}
            aria-invalid={errors.role ? "true" : undefined}
            aria-describedby={errors.role ? "role-error" : undefined}
            required
            className={`min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-ink outline-none transition focus:ring-4 focus:ring-brand-100 ${
              errors.role ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-brand-500"
            }`}
          >
            {roles.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
          {errors.role && <p id="role-error" role="alert" className="text-xs font-medium text-red-600">{errors.role}</p>}
        </div>

        <FormField
          id="identifier"
          name="identifier"
          label="Email or phone number"
          placeholder="you@example.com or +91 98765 43210"
          autoComplete="username"
          value={identifier}
          onChange={(event) => { setIdentifier(event.target.value); setErrors((current) => ({ ...current, identifier: undefined })); }}
          error={errors.identifier}
          required
        />

        <PasswordField
          id="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined })); }}
          error={errors.password}
          required
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
            <input
              type="checkbox"
              name="rememberMe"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Remember me
          </label>
          <button type="button" onClick={showResetNotice} className="text-sm font-bold text-brand-600 hover:text-brand-700">
            Forgot password?
          </button>
        </div>

        {notice && <p role="status" className="rounded-xl bg-brand-50 px-4 py-3 text-sm leading-5 text-brand-700">{notice}</p>}

        <button
          type="submit"
          disabled={isLoading}
          aria-busy={isLoading}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-wait disabled:opacity-70"
        >
          {isLoading && <FiLoader className="animate-spin" aria-hidden="true" />}
          {isLoading ? "Validating details…" : "Login"}
        </button>

        <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-3.5 text-center">
          <p className="text-xs font-semibold text-slate-600">
            Previewing Part 3? Jump directly into the Super Admin dashboard:
          </p>
          <button
            type="button"
            onClick={handleDemoSuperAdminAccess}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-600 hover:text-white"
          >
            <FiShield size={14} aria-hidden="true" />
            Enter Super Admin Portal (Demo)
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
