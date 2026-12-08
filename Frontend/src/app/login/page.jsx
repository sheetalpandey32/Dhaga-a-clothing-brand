"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/src/hooks/useAuth.js";
import { FullPageSpinner } from "@/src/components/RequireAuth";
import {
  AUTH_ERRORS,
  AuthCard,
  Field,
  FormError,
  GoogleButton,
  OrDivider,
  PrimaryButton,
  safeNext,
} from "@/src/components/authShared";

function LoginForm() {
  const router = useRouter();
  const { user, loading: authLoading, login, loginWithGoogle } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [formError, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // ?error= comes from the Google callback, ?next= from RequireAuth
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const code = params.get("error");
  const urlError = code ? AUTH_ERRORS[code] || AUTH_ERRORS.google_failed : "";
  const error = formError ?? urlError;

  useEffect(() => {
    // Coming back via the browser's back button from Google: reset the spinner
    const onShow = (e) => e.persisted && setLoading(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Already signed in? Skip the form.
  useEffect(() => {
    if (!authLoading && user && !loading) {
      router.replace(next || (user.role === "admin" ? "/admin" : "/account"));
    }
  }, [authLoading, user, loading, next, router]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      await login({ email: form.email.trim(), password: form.password }, next);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    setError("");
    setLoading(true);
    loginWithGoogle();
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to track orders and manage your account."
      benefits={["Track your orders in real time", "Manage your profile & addresses", "Early access to new collections"]}
    >
      <GoogleButton onClick={handleGoogle} disabled={loading} />
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={onChange}
          required
        />
        <Field
          label="Password"
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={form.password}
          onChange={onChange}
          required
        />
        <div className="pt-2">
          <PrimaryButton loading={loading}>Sign in</PrimaryButton>
        </div>
      </form>

      <p className="mt-7 text-center text-sm text-ink-500">
        New to Dhaga?{" "}
        <Link href="/signup" className="font-semibold text-brand-800 underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}


export default function LoginPage() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <LoginForm />
    </Suspense>
  );
}
