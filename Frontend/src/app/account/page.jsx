"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from '@/src/services/api.js'
import { authService } from "@/src/services/authService.js";

// Change this to your real "orders of the logged-in user" endpoint.
const ORDERS_ENDPOINT = "/orders/my-orders";

const TABS = ["Recent Orders", "Profile"];

const formatMoney = (n) =>
  `Rs. ${Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "-";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function StatCard({ value, label }) {
  return (
    <div className="rounded-2xl bg-neutral-100 px-5 py-4 sm:px-6">
      <p className="text-2xl font-extrabold tracking-tight text-neutral-900">
        {value}
      </p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">
        {label}
      </p>
    </div>
  );
}

function OrdersPanel({ orders }) {
  if (orders.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-neutral-500">
        You haven&apos;t placed any orders yet.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-neutral-200">
      {orders.map((order) => {
        const id = order.id ?? order._id;
        const total =
          order.total_price ?? order.totalPrice ?? order.total ?? 0;
        return (
          <li
            key={id}
            className="flex items-center justify-between gap-4 py-4"
          >
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                Order #{id}
              </p>
              <p className="text-xs text-neutral-500">
                {formatDate(order.created_at ?? order.createdAt)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-neutral-900">
                {formatMoney(total)}
              </p>
              {order.status && (
                <p className="text-xs capitalize text-neutral-500">
                  {order.status}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ProfilePanel({ user }) {
  const rows = [
    { label: "Name", value: user.name },
    { label: "Email", value: user.email },
    { label: "Phone", value: user.phone || "Not added" },
    {
      label: "Member since",
      value: formatDate(user.created_at ?? user.createdAt),
    },
  ];

  return (
    <dl className="divide-y divide-neutral-200">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <dt className="text-sm text-neutral-500">{row.label}</dt>
          <dd className="text-sm font-medium text-neutral-900">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!localStorage.getItem("token")) {
        router.replace("/login");
        return;
      }

      try {
        const data = await authService.getProfile();
        const profile = data?.user ?? data?.data?.user ?? data?.data ?? data;
        if (cancelled) return;
        setUser(profile);
      } catch {
        if (!cancelled) {
          localStorage.removeItem("token");
          router.replace("/login");
        }
        return;
      }

      try {
        const res = await api.get(ORDERS_ENDPOINT);
        const list = res.data?.orders ?? res.data?.data ?? res.data ?? [];
        if (!cancelled) setOrders(Array.isArray(list) ? list : []);
      } catch {
        // Orders are optional here: show the empty state if the call fails.
        if (!cancelled) setOrders([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // If any request elsewhere gets a 401, api.js fires this event.
  useEffect(() => {
    const onUnauthorized = () => router.replace("/login");
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, [router]);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await authService.logout();
    } catch {
      // Clear the local session even if the server call fails.
    } finally {
      localStorage.removeItem("token");
      router.replace("/login");
    }
  }, [router]);

  const totalSpent = useMemo(
    () =>
      orders.reduce(
        (sum, o) =>
          sum + Number(o.total_price ?? o.totalPrice ?? o.total ?? 0),
        0
      ),
    [orders]
  );

  if (loading || !user) {
    return (
      <main className="min-h-screen bg-neutral-100 px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl animate-pulse rounded-3xl bg-white p-8 shadow-xl shadow-neutral-300/40">
          <div className="h-8 w-64 rounded bg-neutral-200" />
          <div className="mt-3 h-4 w-48 rounded bg-neutral-200" />
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="h-24 rounded-2xl bg-neutral-100" />
            <div className="h-24 rounded-2xl bg-neutral-100" />
            <div className="h-24 rounded-2xl bg-neutral-100" />
          </div>
        </div>
      </main>
    );
  }

  const isGoogleUser =
    Boolean(user.googleId || user.google_id) ||
    user.provider === "google" ||
    user.auth_provider === "google";

  const createdAt = user.created_at ?? user.createdAt;
  const memberSince = createdAt ? new Date(createdAt).getFullYear() : "-";

  return (
    <main className="min-h-screen bg-neutral-100 px-4 py-10 sm:px-8">
      <section className="mx-auto max-w-6xl rounded-3xl bg-white p-6 shadow-xl shadow-neutral-300/40 sm:p-10">
        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
                Hi, {user.name}
              </h1>
              {isGoogleUser && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-neutral-800">
                  <GoogleIcon />
                  Verified with Google
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-neutral-500">{user.email}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-xl border border-neutral-200 bg-white px-6 py-2.5 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50 focus-visible:outline  focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? "Logging out..." : "Log Out"}
          </button>
        </header>

        {/* Stats */}
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <StatCard value={orders.length} label="Orders" />
          <StatCard value={formatMoney(totalSpent)} label="Total spent" />
          <StatCard value={memberSince} label="Member since" />
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Account sections"
          className="mt-8 inline-flex rounded-2xl bg-neutral-100 p-1.5"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab)}
                className={`rounded-xl px-5 py-2 text-sm font-semibold transition focus-visible:outline  focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                  selected
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Panel */}
        <div role="tabpanel" className="mt-6 min-h-32">
          {activeTab === "Recent Orders" ? (
            <OrdersPanel orders={orders} />
          ) : (
            <ProfilePanel user={user} />
          )}
        </div>
      </section>
    </main>
  );
}