"use client";

// Shared building blocks for the login and signup pages.
import { useState } from "react";
import { FiCheck, FiEye, FiEyeOff } from "react-icons/fi";
import { Logo } from "./Navbar";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1400&q=85";

export function AuthCard({ title, subtitle, benefits = [], children }) {
  return (
    <main className="grid min-h-[calc(100dvh-4rem)] bg-cream-100 md:min-h-[calc(100dvh-5rem)] lg:grid-cols-[1.05fr_1fr]">
      {/* Editorial panel (desktop) */}
      <section
        className="relative hidden overflow-hidden bg-brand-800 lg:block"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 animate-fade bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(180deg, rgb(26 42 34 / .15) 0%, rgb(26 42 34 / .85) 100%), url('${HERO_IMAGE}')`,
          }}
        />
        <div className="relative flex h-full flex-col justify-end p-12 text-cream-50 xl:p-16">
          <p className="eyebrow text-gold-300">Made with care in Nepal</p>
          <h2 className="mt-4 max-w-md font-serif text-5xl leading-[1.08]">
            A little bit of home, wherever you go.
          </h2>
          {benefits.length > 0 && (
            <ul className="mt-10 space-y-3">
              {benefits.map((item) => (
                <li key={item} className="flex items-center gap-3 text-[15px] text-cream-100/90">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-cream-50/15">
                    <FiCheck size={13} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center px-5 py-10 sm:px-8 sm:py-16">
        <div className="w-full max-w-md animate-rise">
          <div className="mb-8 text-center lg:hidden">
            <Logo className="text-3xl" />
          </div>
          <div className="rounded-[28px] border border-cream-300/70 bg-white p-6 shadow-lift sm:p-10">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-ink-900 sm:text-[34px]">{title}</h1>
            <p className="mt-2 text-[15px] text-ink-500">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function GoogleButton({ onClick, children = "Continue with Google", disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-13 w-full items-center justify-center gap-3 rounded-full border border-cream-400 bg-white text-[15px] font-medium text-ink-900 transition hover:border-ink-400 hover:bg-cream-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
        <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
      </svg>
      {children}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-7 flex items-center gap-4" role="separator">
      <span className="h-px flex-1 bg-cream-300" />
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-400">or with email</span>
      <span className="h-px flex-1 bg-cream-300" />
    </div>
  );
}

export function Field({ label, id, type = "text", error, ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13px] font-semibold text-ink-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-13 w-full rounded-2xl border bg-cream-50 px-4 text-[15px] text-ink-900 outline-none transition placeholder:text-ink-300 focus:border-brand-700 focus:bg-white focus:ring-4 focus:ring-brand-700/10 ${
            isPassword ? "pr-12" : ""
          } ${error ? "border-clay-500" : "border-cream-300"}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-400 transition hover:text-ink-900"
          >
            {show ? <FiEyeOff size={18} /> : <FiEye size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-clay-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function PrimaryButton({ loading, children, ...props }) {
  return (
    <button type="submit" disabled={loading} className="btn-primary h-13 w-full text-[15px]" {...props}>
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-cream-50/40 border-t-cream-50" />}
      {loading ? "Please wait…" : children}
    </button>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="animate-fade rounded-2xl border border-clay-200 bg-clay-50 px-4 py-3 text-sm text-clay-700">
      {message}
    </div>
  );
}

/** Only allow same-site relative redirects (prevents open-redirects via ?next=). */
export const safeNext = (value) =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")
    ? value
    : null;

export const AUTH_ERRORS = {
  google_cancelled: "Google sign-in was cancelled.",
  google_expired: "Google sign-in took too long. Please try again.",
  google_unverified: "Your Google email isn't verified.",
  google_unavailable: "Google sign-in isn't configured on the server yet.",
  google_failed: "Google sign-in failed. Please try again.",
  session_expired: "Your session has expired. Please sign in again.",
};
