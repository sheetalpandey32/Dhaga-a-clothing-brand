"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/hooks/useAuth.js";
import {
  AuthCard,
  Field,
  FormError,
  GoogleButton,
  OrDivider,
  PrimaryButton,
} from "@/src/components/authShared";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0..4
}
const STRENGTH = ["Too short", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLOR = ["bg-cream-300", "bg-clay-500", "bg-gold-400", "bg-brand-500", "bg-brand-800"];

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading: authLoading, register, loginWithGoogle } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user && !loading) router.replace(user.role === "admin" ? "/admin" : "/account");
  }, [authLoading, user, loading, router]);

  useEffect(() => {
    const onShow = (e) => e.persisted && setLoading(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Enter your full name.";
    else if (form.name.trim().length > 100) next.name = "Name is too long.";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
    else if (form.password.length > 72) next.password = "Use at most 72 characters.";
    if (form.confirmPassword !== form.password) next.confirmPassword = "Passwords don’t match.";
    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  const handleGoogle = () => {
    setError("");
    setLoading(true);
    loginWithGoogle();
  };

  const strength = passwordStrength(form.password);

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Dhaga to order faster and follow every delivery."
      benefits={["Track your orders in real time", "Save addresses for faster checkout", "View your full order history"]}
    >
      <GoogleButton onClick={handleGoogle} disabled={loading}>
        Sign up with Google
      </GoogleButton>
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field label="Full name" id="name" autoComplete="name" placeholder="Aarati Shrestha" value={form.name} onChange={onChange} error={errors.name} />
        <Field label="Email" id="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={onChange} error={errors.email} />
        <div>
          <Field
            label="Password"
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={onChange}
            error={errors.password}
          />
          {form.password && !errors.password && (
            <div className="mt-2.5 flex items-center gap-3" aria-live="polite">
              <div className="flex flex-1 gap-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? STRENGTH_COLOR[strength] : "bg-cream-300"}`}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-xs text-ink-500">{STRENGTH[strength]}</span>
            </div>
          )}
        </div>
        <Field
          label="Confirm password"
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={form.confirmPassword}
          onChange={onChange}
          error={errors.confirmPassword}
        />
        <div className="pt-2">
          <PrimaryButton loading={loading}>Create account</PrimaryButton>
        </div>
        <p className="text-center text-xs leading-relaxed text-ink-400">
          By creating an account you agree to our{" "}
          <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-ink-700">
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <p className="mt-7 text-center text-sm text-ink-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-800 underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
