'use client';
import { useEffect, useState } from "react";
import Link from 'next/link';
import { useAuth } from "@/src/hooks/useAuth.js";
import {
  AuthCard,
  GoogleButton,
  OrDivider,
  Field,
  PrimaryButton,
  FormError,
} from "@/src/components/authShared";

const GOOGLE_ERRORS = {
  google_cancelled: "Google sign-in was cancelled.",
  google_expired: "Google sign-in took too long. Please try again.",
  google_unverified: "Your Google email isn't verified.",
  google_failed: "Google sign-in failed. Try again.",
};

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();

  // Show errors sent back from the Google callback (?error=google_failed)
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (code) setError(GOOGLE_ERRORS[code] || GOOGLE_ERRORS.google_failed);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ email, password }); // AuthContext redirects on success
    } catch (err) {
      setError(err.message || "Unable to sign in. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    setError("");
    setLoading(true);
    loginWithGoogle(); // leaves the page and goes to Google
  };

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
      <GoogleButton onClick={handleGoogle} disabled={loading} />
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