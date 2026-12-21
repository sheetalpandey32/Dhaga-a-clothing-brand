"use client";

import { useEffect, useMemo, useState } from "react";
import { FiBox, FiLayers, FiShoppingBag, FiUsers } from "react-icons/fi";
import api, { getErrorMessage } from "@/src/services/api.js";
import { useAuth } from "@/src/hooks/useAuth.js";


function Stat({ icon: Icon, label, value, hint }) {
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-ink-500">{label}</p>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-200 text-brand-800">
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-4 font-serif text-4xl sm:text-4xl">
        {value ?? <span className="inline-block h-9 w-16 animate-pulse rounded bg-cream-200 align-middle" />}
      </p>
      {hint && <p className="mt-1 text-md text-ink-400">{hint}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ products: null, categories: null, orders: null, customers: null, recent: [] });
  const [error, setError] = useState("");


  useEffect(() => {
    let cancelled = false;
    Promise.all([api.get("/product/admin/all"), api.get("/category"), api.get("/order"), api.get("/user/admin/all")])
      .then(([p, c, o, u]) => {

        if (cancelled) return;
        setStats({
          products: p.data.products.length ?? 0,
          categories: Array.isArray(c.data) ? c.data.length : 0,
          orders: o.data.orders.length ?? 0,
          customers: u.data.users.filter((x) => x.role === "user").length,
          recent: p.data.products.slice(-5).reverse(),
        });
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="animate-rise space-y-8">
      <div>
        <p className="eyebrow">Overview</p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Welcome back, {user.name.split(" ")[0]}</h1>
        <p className="mt-2 text-ink-500">Here&apos;s what&apos;s happening in the Dhaga store.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-clay-200 bg-clay-50 px-4 py-3 text-sm text-clay-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={FiBox} label="Products" value={stats.products} hint="Live from the catalogue" />
        <Stat icon={FiLayers} label="Categories" value={stats.categories} />
        <Stat icon={FiShoppingBag} label="Orders" value={stats.orders}  />
        <Stat icon={FiUsers} label="Customers" value={stats.customers} hint="Registered accounts, excluding admins" />
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-cream-200 px-6 py-5">
          <h2 className="font-serif text-xl">Latest products</h2>
        </div>
        {stats.recent.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-ink-500">
            No products yet. Add one from the Products page.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-130 text-left text-sm">
              <thead className="bg-cream-50 text-xs uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Name</th>
                  <th className="px-6 py-3 font-semibold">Price</th>
                  <th className="px-6 py-3 font-semibold">Stock</th>
                  <th className="px-6 py-3 font-semibold">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {stats.recent.map((p) => (
                  <tr key={p.id} className="transition hover:bg-cream-50">
                    <td className="px-6 py-4 font-medium">{p.name}</td>
                    <td className="px-6 py-4">Rs. {Number(p.price).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          p.stock > 0 ? "bg-brand-50 text-brand-700" : "bg-clay-50 text-clay-700"
                        }`}
                      >
                        {p.stock > 0 ? `${p.stock} instock` : "outofstock"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-ink-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}