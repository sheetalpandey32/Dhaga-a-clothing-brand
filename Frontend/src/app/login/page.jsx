'use client';
import { useState } from "react";
import Link from 'next/link';
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/hooks/useAuth.js";
import {
  AuthCard,
  GoogleButton,
  OrDivider,
  Field,
  PrimaryButton,
  FormError,
} from "@/src/components/authShared";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ email, password });
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err?.message || "Unable to sign in. Try again.");
    } finally {
      setLoading(false);
    }
  };

  async function handleGoogle() {
    setError("");
    try {
      router.push("http://localhost:8000/api/user/google");
    } catch (err) {
      setError(err?.message || "Google sign-in failed. Try again.");
    }
 }

  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Sign in to view your orders and account"
      benefits={[
        "Track your orders in real time",
        "Manage your profile & addresses",
        "Cancel eligible orders anytime",
      ]}
    >
      <GoogleButton onClick={handleGoogle} />
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError message={error} />
        <Field
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          label="Password"
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <div className="pt-1">
          <PrimaryButton loading={loading}>Sign In</PrimaryButton>
        </div>
      </form>

      <p className="mt-6 text-center text-[15px] text-neutral-500">
        Don’t have an account?{" "}
        <Link href="/signup" className="font-bold text-[#524811] hover:underline">
          Create one
        </Link>
      </p>
    </AuthCard>
  );
}