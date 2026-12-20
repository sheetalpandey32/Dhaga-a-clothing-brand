"use client";

import { useEffect, useState } from "react";
import OrderCard from "@/src/components/OrderCard";
import api, { getErrorMessage } from "@/src/services/api";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
// what an order can be changed to from each status
const NEXT = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get("/order", { params: filter ? { status: filter } : {} })
      .then((res) => !cancelled && setOrders(res.data.orders))
      .catch((err) => !cancelled && setError(getErrorMessage(err, "Could not load orders.")));
    return () => {
      cancelled = true;
    };
  }, [filter]);

  const changeStatus = async (order, status) => {
    if (status === "cancelled" && !window.confirm("Cancel this order? The stock will be put back.")) return;
    try {
      await api.patch(`/order/${order.id}/status`, { status });
      setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status } : o)));
    } catch (err) {
      alert(getErrorMessage(err, "Could not update the order."));
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status" className="rounded-lg border p-2 capitalize">
          <option value="">All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {!orders && !error && <p>Loading orders...</p>}
      {orders?.length === 0 && <p>No orders found.</p>}

      <div className="space-y-4">
        {orders?.map((order) => (
          <OrderCard key={order.id} order={order}>
            <p className="text-ink-500">Customer: {order.customerName ?? "Deleted user"} {order.customerEmail && `(${order.customerEmail})`}</p>
            {NEXT[order.status].length > 0 && (
              <label className="flex items-center gap-2 pt-2">
                Change status:
                <select
                  value=""
                  onChange={(e) => e.target.value && changeStatus(order, e.target.value)}
                  className="rounded-lg border p-2 capitalize"
                >
                  <option value="">Select...</option>
                  {NEXT[order.status].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            )}
          </OrderCard>
        ))}
      </div>
    </div>
  );
}
