import Image from "next/image";
import { getImageUrl } from "@/src/services/api";

export const STATUS_STYLE = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export const money = (value) => `Rs. ${Number(value).toLocaleString()}`;

// One order, used on the customer account page and in the admin list.
export default function OrderCard({ order, children }) {
  return (
    <article className="rounded-xl border border-cream-300 bg-white p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">Order #{order.id}</p>
          <p className="text-sm text-ink-500">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[order.status]}`}>
          {order.status}
        </span>
      </header>

      <ul className="mt-4 divide-y divide-cream-200">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded bg-cream-200">
              {getImageUrl(item.imageUrl) && (
                <Image src={getImageUrl(item.imageUrl)} alt={item.name} fill unoptimized className="object-cover" />
              )}
            </div>
            <div className="flex-1 text-sm">
              <p className="font-medium">{item.name}</p>
              <p className="text-ink-500">
                {[item.color, item.size].filter(Boolean).join(" / ")} × {item.quantity}
              </p>
            </div>
            <p className="text-sm">{money(item.unitPrice * item.quantity)}</p>
          </li>
        ))}
      </ul>

      <footer className="mt-3 space-y-1 border-t border-cream-200 pt-3 text-sm">
        <p className="flex justify-between"><span>Delivery</span><span>{money(order.deliveryCharge)}</span></p>
        <p className="flex justify-between font-semibold"><span>Total (cash on delivery)</span><span>{money(order.total)}</span></p>
        <p className="text-ink-500">
          {order.shippingName}, {order.phone} · {order.address}
        </p>
        {order.note && <p className="text-ink-500">Note: {order.note}</p>}
        {children}
      </footer>
    </article>
  );
}