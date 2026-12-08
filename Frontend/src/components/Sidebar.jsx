"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiBox, FiExternalLink, FiGrid, FiLayers, FiShoppingBag, FiUsers } from "react-icons/fi";

const ITEMS = [
  { label: "Dashboard", href: "/admin", icon: FiGrid },
  { label: "Products", href: "/admin/products", icon: FiBox, soon: true },
  { label: "Categories", href: "/admin/category", icon: FiLayers, soon: true },
  { label: "Orders", href: "/admin/orders", icon: FiShoppingBag, soon: true },
  { label: "Users", href: "/admin/users", icon: FiUsers, soon: true },
];

export default function Sidebar({ onNavigate }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full flex-col bg-brand-900 text-cream-100">
      <div className="flex h-16 items-center gap-2 px-6">
        <Link href="/" className="font-logo text-2xl italic" onClick={onNavigate}>
          Dhaga<span className="text-clay-400">.</span>
        </Link>
        <span className="rounded-full bg-cream-50/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-cream-200">
          Admin
        </span>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-cream-300/50">Manage</p>
        <ul className="space-y-1">
          {ITEMS.map(({ label, href, icon: Icon, soon }) => {
            const active = pathname === href;
            const base = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition";
            return (
              <li key={href}>
                {soon ? (
                  <span className={`${base} cursor-not-allowed text-cream-300/40`} aria-disabled="true">
                    <Icon size={17} /> {label}
                    <span className="ml-auto rounded-full bg-cream-50/5 px-2 py-0.5 text-[10px] uppercase tracking-wider">Soon</span>
                  </span>
                ) : (
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`${base} ${active ? "bg-cream-50 text-brand-900 shadow-soft" : "text-cream-200 hover:bg-cream-50/10"}`}
                  >
                    <Icon size={17} /> {label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-cream-50/10 p-3">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-cream-200 transition hover:bg-cream-50/10">
          <FiExternalLink size={17} /> View storefront
        </Link>
      </div>
    </aside>
  );
}
