"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import RequireAuth from "@/src/components/RequireAuth";
import { useAuth } from "@/src/hooks/useAuth.js";
import { clearCart, useCart } from "@/src/hooks/useCart.js";
import api, { getErrorMessage } from "@/src/services/api.js";

const field = "w-full rounded-lg border border-cream-400 bg-white p-3";

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <Checkout />
    </RequireAuth>
  );
}

function Checkout() {
  const { user } = useAuth();
  const router = useRouter();
  const { items, total } = useCart();
  // RequireAuth only renders this once the user is loaded
  const [form, setForm] = useState({ shippingName: user?.name ?? "", phone: "", address: "", note: "", deliveryArea: "inside_valley" });
  const [rates, setRates] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    api
      .get("/order/delivery-rates")
      .then((res) => setRates(res.data.rates))
      .catch((err) => setError(getErrorMessage(err, "Could not load delivery charges.")));
  }, []);
  const delivery = rates?.[form.deliveryArea];

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/order", {
        ...form,
        items: items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
      });
      setPlaced(true);
      clearCart();
      router.push("/account");
    } catch (err) {
      setError(getErrorMessage(err, "Could not place your order."));
      setLoading(false);
    }
  };

  if (items.length === 0 && !placed) {
    return (
      <main className="mx-auto max-w-3xl p-10 text-center">
        <p>Your cart is empty.</p>
        <Link href="/#collection" className="btn-primary mt-6 inline-flex">Start shopping</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-10 p-6 md:grid-cols-[1fr_340px]">
      <form onSubmit={submit} className="space-y-4">
        <h1 className="font-serif text-3xl">Delivery details</h1>

        <label className="block">Full name
          <input name="shippingName" value={form.shippingName} onChange={change} required maxLength={100} className={field} />
        </label>
        <label className="block">Phone
          <input name="phone" value={form.phone} onChange={change} required inputMode="tel" placeholder="98XXXXXXXX" className={field} />
        </label>
        <label className="block">Delivery area
          <select name="deliveryArea" value={form.deliveryArea} onChange={change} className={field}>
            <option value="inside_valley">Inside Kathmandu Valley</option>
            <option value="outside_valley">Outside Kathmandu Valley</option>
          </select>
        </label>
        <label className="block">Address
          <textarea name="address" value={form.address} onChange={change} required rows={3} maxLength={500} className={field} />
        </label>
        <label className="block">Note (optional)
          <textarea name="note" value={form.note} onChange={change} rows={2} maxLength={500} className={field} />
        </label>

        <p className="rounded-lg bg-cream-200 p-3 text-sm">Payment: cash on delivery. You pay when your order arrives.</p>

        {error && <p role="alert" className="text-red-600">{error}</p>}

        <button type="submit" disabled={loading || !rates} className="btn-primary disabled:opacity-50">
          {loading ? "Placing order..." : "Place order"}
        </button>
      </form>

      <aside className="h-fit rounded-xl border border-cream-300 p-5">
        <h2 className="mb-3 font-semibold">Order summary</h2>
        <ul className="space-y-2 text-sm">
          {items.map((i) => (
            <li key={`${i.productId}-${i.variantId ?? 0}`} className="flex justify-between gap-3">
              <span>{i.name} {[i.color, i.size].filter(Boolean).join(" / ")} × {i.quantity}</span>
              <span>Rs. {(Number(i.price) * i.quantity).toLocaleString()}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between border-t border-cream-300 pt-4 text-sm">
          <span>Subtotal</span><span>Rs. {total.toLocaleString()}</span>
        </p>
        <p className="mt-2 flex justify-between text-sm">
          <span>Delivery</span><span>{rates ? `Rs. ${delivery}` : "..."}</span>
        </p>
        <p className="mt-2 flex justify-between font-semibold">
          <span>Total</span><span>{rates ? `Rs. ${(total + delivery).toLocaleString()}` : "..."}</span>
        </p>
      </aside>
    </main>
  );
}