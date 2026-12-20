"use client";

import Image from "next/image";
import Link from "next/link";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { removeFromCart, setQuantity, useCart } from "@/src/hooks/useCart.js";
import { getImageUrl } from "@/src/services/api.js";

export default function CartPage() {
  const { items, total } = useCart();

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl p-10 text-center">
        <h1 className="font-serif text-3xl">Your cart is empty</h1>
        <Link href="/#collection" className="btn-primary mt-6 inline-flex">Start shopping</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 font-serif text-3xl">Your cart</h1>

      <ul className="divide-y divide-cream-300">
        {items.map((item) => (
          <li key={`${item.productId}-${item.variantId ?? 0}`} className="flex gap-4 py-5">
            <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-cream-200">
              {getImageUrl(item.imageUrl) && (
                <Image src={getImageUrl(item.imageUrl)} alt={item.name} fill unoptimized className="object-cover" />
              )}
            </div>

            <div className="flex-1">
              <Link href={`/product/${item.productId}`} className="font-semibold">{item.name}</Link>
              {(item.color || item.size) && (
                <p className="text-sm text-ink-500">{[item.color, item.size].filter(Boolean).join(" / ")}</p>
              )}
              <p className="mt-1">Rs. {Number(item.price).toLocaleString()}</p>

              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity(item, item.quantity - 1)}
                  className="rounded-lg border border-cream-400 p-2"
                >
                  <FiMinus />
                </button>
                <span className="w-6 text-center">{item.quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={item.quantity >= item.max}
                  onClick={() => setQuantity(item, item.quantity + 1)}
                  className="rounded-lg border border-cream-400 p-2 disabled:opacity-40"
                >
                  <FiPlus />
                </button>
                <button type="button" onClick={() => removeFromCart(item)} className="ml-auto flex items-center gap-1 text-sm text-red-600">
                  <FiTrash2 /> Remove
                </button>
              </div>
            </div>

            <p className="font-semibold">Rs. {(Number(item.price) * item.quantity).toLocaleString()}</p>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t border-cream-300 pt-6">
        <p className="text-xl">Total: <strong>Rs. {total.toLocaleString()}</strong></p>
        <Link href="/checkout" className="btn-primary">Checkout</Link>
      </div>
    </main>
  );
}
