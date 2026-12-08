"use client";

import { useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiLogOut, FiPackage, FiShield, FiUser } from "react-icons/fi";
import { useAuth } from "@/src/hooks/useAuth.js";
import RequireAuth from "@/src/components/RequireAuth";

const TABS = [
  { id: "orders", label: "Orders", icon: FiPackage },
  { id: "profile", label: "Profile", icon: FiUser },
  { id: "security", label: "Sign-in & security", icon: FiShield },
];

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-3.5 w-3.5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function StatCard({ value, label }) {
  return (
    <div className="rounded-2xl border border-cream-300/70 bg-cream-50 px-5 py-4">
      <p className="font-serif text-2xl text-ink-900 sm:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500">{label}</p>
    </div>
  );
}

function OrdersPanel() {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-cream-200 text-brand-800">
        <FiPackage size={26} />
      </span>
      <h3 className="mt-5 font-serif text-2xl">No orders yet</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-500">
        When you place an order it will show up here, with live tracking from our studio to your door.
      </p>
      <Link href="/#collection" className="btn-primary mt-7">
        Start shopping <FiArrowRight />
      </Link>
    </div>
  );
}

function DetailList({ rows }) {
  return (
    <dl className="divide-y divide-cream-200">
      {rows.map((row) => (
        <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[200px_1fr] sm:items-center">
          <dt className="text-sm text-ink-500">{row.label}</dt>
          <dd className="break-all text-[15px] font-medium text-ink-900 sm:break-normal">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function AccountView() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState("orders");
  const [loggingOut, setLoggingOut] = useState(false);

  const isGoogle = user.provider === "google";
  const memberSince = user.createdAt ? new Date(user.createdAt).getFullYear() : "—";

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  return (
    <main className="container-page py-8 sm:py-14">
      {/* Header */}
      <section className="card animate-rise overflow-hidden">
        <div className="bg-[radial-gradient(ellipse_at_top_right,var(--color-cream-200),transparent_60%)] p-6 sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-800 font-serif text-xl text-cream-50 sm:h-16 sm:w-16 sm:text-2xl">
                {user.name?.[0]?.toUpperCase() || "U"}
              </span>
              <div className="min-w-0">
                <p className="eyebrow">My account</p>
                <h1 className="mt-1 truncate font-serif text-2xl sm:text-4xl">Namaste, {user.name.split(" ")[0]}</h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-ink-500">
                  <span className="truncate">{user.email}</span>
                  {isGoogle && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-2.5 py-0.5 text-xs font-medium text-ink-700">
                      <GoogleIcon /> Google
                    </span>
                  )}
                  {user.role === "admin" && (
                    <span className="rounded-full bg-brand-800 px-2.5 py-0.5 text-xs font-medium text-cream-50">Admin</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              {user.role === "admin" && (
                <Link href="/admin" className="btn-primary flex-1 sm:flex-none">
                  Dashboard
                </Link>
              )}
              <button type="button" onClick={handleLogout} disabled={loggingOut} className="btn-ghost flex-1 sm:flex-none">
                <FiLogOut /> {loggingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
            <StatCard value="0" label="Orders" />
            <StatCard value="Rs. 0" label="Total spent" />
            <StatCard value={memberSince} label="Member since" />
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav
          aria-label="Account sections"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible"
        >
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-full px-5 py-3 text-sm font-medium transition lg:rounded-2xl ${
                tab === id
                  ? "bg-brand-800 text-cream-50 shadow-soft"
                  : "bg-white text-ink-700 ring-1 ring-cream-300 hover:ring-brand-700"
              }`}
            >
              <Icon /> {label}
            </button>
          ))}
        </nav>

        <div key={tab} className="card animate-fade p-6 sm:p-8">
          {tab === "orders" && (
            <>
              <h2 className="font-serif text-2xl">Recent orders</h2>
              <OrdersPanel />
            </>
          )}
          {tab === "profile" && (
            <>
              <h2 className="mb-2 font-serif text-2xl">Profile</h2>
              <DetailList
                rows={[
                  { label: "Full name", value: user.name },
                  { label: "Email", value: user.email },
                  { label: "Account type", value: user.role === "admin" ? "Administrator" : "Customer" },
                  { label: "Member since", value: formatDate(user.createdAt) },
                ]}
              />
            </>
          )}
          {tab === "security" && (
            <>
              <h2 className="mb-2 font-serif text-2xl">Sign-in &amp; security</h2>
              <DetailList
                rows={[
                  { label: "Sign-in methods", value: isGoogle ? "Google · Email" : "Email & password" },
                  { label: "Session", value: "Secure, httpOnly cookie · expires after 7 days" },
                ]}
              />
              <button type="button" onClick={handleLogout} disabled={loggingOut} className="btn-ghost mt-6">
                <FiLogOut /> Sign out of this device
              </button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default function AccountPage() {
  return (
    <RequireAuth>
      <AccountView />
    </RequireAuth>
  );
}
