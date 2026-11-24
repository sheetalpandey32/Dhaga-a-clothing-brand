"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AuthCard,
  GoogleButton,
  OrDivider,
  Field,
  PrimaryButton,
  FormError,
} from "@/src/components/authShared";
 import { useAuth } from "@/src/hooks/useAuth.js";

export default function RegisterPage() {
  const router = useRouter();
  const { register, loginWithGoogle } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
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
       await register({ name: form.name, email: form.email, password: form.password , confirmPassword: form.confirmPassword});
      router.push("/");
    } catch (err) {
      setError(err?.message || "Could not create your account. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    try {
      // await loginWithGoogle();
    } catch (err) {
      setError(err?.message || "Google sign-up failed. Try again.");
    }
  }

  return (
    <AuthCard
      title="Create Account"
      subtitle="Join to place orders and manage your account"
      benefits={[
        "Track your orders in real time",
        "Save addresses for faster checkout",
        "View your full order history",
      ]}
    >
      <GoogleButton onClick={handleGoogle}>Sign up with Google</GoogleButton>
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field
          label="Full name"
          id="name"
          autoComplete="name"
          value={form.name}
          onChange={onChange}
          error={errors.name}
        />
        <Field
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={onChange}
          error={errors.email}
        />
        <Field
          label="Password"
          id="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={onChange}
          error={errors.password}
        />
        <Field
          label="Confirm password"
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={onChange}
          error={errors.confirmPassword}
        />
        <div className="pt-1">
          <PrimaryButton loading={loading}>Create Account</PrimaryButton>
        </div>
      </form>

      <p className="mt-6 text-center text-[15px] text-neutral-500">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-[#524811] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}