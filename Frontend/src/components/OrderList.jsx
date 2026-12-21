"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import OrderCard from "@/src/components/OrderCard";
import api, { getErrorMessage } from "@/src/services/api";

export default function OrdersList({ onLoad }) {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    api
      .get("/order/mine")
      .then((res) => setOrders(res.data.orders))
      .catch((err) => setError(getErrorMessage(err, "Could not load your orders.")));

  useEffect(() => {
    load();
  }, []);

  // pass the list up so the account page can show its totals
  useEffect(() => {
    if (orders) onLoad?.(orders);
  }, [orders, onLoad]);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      await api.patch(`/order/${id}/cancel`);
      load();
    } catch (err) {
      alert(getErrorMessage(err, "Could not cancel the order."));
    }
  };

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!orders) return <p className="p-6">Loading orders...</p>;

  if (orders.length === 0) {
    return (
      <div className="px-4 py-14 text-center">
        <h3 className="font-serif text-2xl">No orders yet</h3>
        <p className="mt-2 text-sm text-ink-500">When you place an order it will show up here.</p>
        <Link href="/#collection" className="btn-primary mt-7 inline-flex">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order}>
          {order.status === "pending" && (
            <button type="button" onClick={() => cancel(order.id)} className="pt-2 text-red-600 underline">
              Cancel order
            </button>
          )}
        </OrderCard>
      ))}
    </div>
  );
}