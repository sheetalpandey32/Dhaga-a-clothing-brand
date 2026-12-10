"use client";

import { useState } from "react";
import { FiLogOut, FiMenu, FiX } from "react-icons/fi";
import Sidebar from "@/src/components/admin/Sidebar";
import RequireAuth from "@/src/components/RequireAuth";
import { useAuth } from "@/src/hooks/useAuth.js";

function AdminShell({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-cream-100 lg:grid lg:grid-cols-[264px_1fr]">
      {/* Desktop sidebar */}
      <div className="sticky top-0 hidden h-dvh lg:block">
        <Sidebar />
      </div>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          className={`absolute inset-0 bg-ink-900/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute inset-y-0 left-0 w-72 transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}
          inert={!open}
        >
          <Sidebar onNavigate={() => setOpen(false)} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-cream-100 hover:bg-cream-50/10"
          >
            <FiX size={20} />
          </button>
        </div>
      </div>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-cream-300 bg-cream-100/85 px-5 backdrop-blur-xl sm:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="-ml-2 grid h-10 w-10 place-items-center rounded-full hover:bg-cream-200 lg:hidden"
          >
            <FiMenu size={20} />
          </button>
          <p className="hidden text-sm text-ink-500 sm:block">
            Signed in as <span className="font-medium text-ink-900">{user.email}</span>
          </p>
          <button type="button" onClick={logout} className="btn-ghost px-4 py-2">
            <FiLogOut /> Sign out
          </button>
        </header>
        <div className="flex-1 p-5 sm:p-8 lg:p-10">{children}</div>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <RequireAuth role="admin">
      <AdminShell>{children}</AdminShell>
    </RequireAuth>
  );
}
