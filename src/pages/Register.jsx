import { useState } from "react";
import { FiLoader } from "react-icons/fi";
import AuthLayout from "../components/layout/AuthLayout.jsx";
import FormField from "../components/ui/FormField.jsx";
import PasswordField from "../components/ui/PasswordField.jsx";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s().-]+$/;

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const digits = phone.replace(/\D/g, "").length;

    if (!fullName.trim()) nextErrors.fullName = "Enter your full name.";
    if (!email.trim()) nextErrors.email = "Enter your email address.";
    else if (!emailPattern.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!phone.trim()) nextErrors.phone = "Enter your phone number.";
    else if (!phonePattern.test(phone.trim()) || digits < 7 || digits > 15) nextErrors.phone = "Enter a valid phone number.";
    if (!password) nextErrors.password = "Create a password.";
    else if (password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (!confirmPassword) nextErrors.confirmPassword = "Confirm your password.";
    else if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";

    setErrors(nextErrors);
    setNotice("");
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setNotice("Your details are valid. Registration is not connected, so no account was created.");
    }, 350);
  }

  return (
    <AuthLayout
      eyebrow="Join CityBus"
      title="Create your account"
      description="Enter your details to get started with CityBus."
      footerText="Already have an account?"
      footerLink="/login"
      footerLabel="Login"
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <FormField
          id="fullName"
          name="fullName"
          label="Full name"
          placeholder="Your full name"
          autoComplete="name"
          value={fullName}
          onChange={(event) => { setFullName(event.target.value); setErrors((current) => ({ ...current, fullName: undefined })); }}
          error={errors.fullName}
          required
        />
        <FormField
          id="email"
          name="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(event) => { setEmail(event.target.value); setErrors((current) => ({ ...current, email: undefined })); }}
          error={errors.email}
          required
        />
        <FormField
          id="phone"
          name="phone"
          label="Phone number"
          type="tel"
          placeholder="+91 98765 43210"
          autoComplete="tel"
          value={phone}
          onChange={(event) => { setPhone(event.target.value); setErrors((current) => ({ ...current, phone: undefined })); }}
          error={errors.phone}
          required
        />
        <PasswordField
          id="password"
          label="Password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={password}
          onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined })); }}
          error={errors.password}
          minLength={8}
          required
        />
        <PasswordField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => { setConfirmPassword(event.target.value); setErrors((current) => ({ ...current, confirmPassword: undefined })); }}
          error={errors.confirmPassword}
          required
        />

        {notice && <p role="status" className="rounded-xl bg-brand-50 px-4 py-3 text-sm leading-5 text-brand-700">{notice}</p>}

        <button
          type="submit"
          disabled={isLoading}
          aria-busy={isLoading}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-wait disabled:opacity-70"
        >
          {isLoading && <FiLoader className="animate-spin" aria-hidden="true" />}
          {isLoading ? "Validating details…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
