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
    <div className="min-h-dvh bg-cream-100 text-ink-900 lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh border-r border-cream-300/80 bg-cream-50 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation"
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={`absolute inset-0 h-full w-full cursor-default bg-ink-900/55 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-70 max-w-[calc(100vw-48px)] overflow-hidden shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
          inert={!open}
        >
          <Sidebar onNavigate={() => setOpen(false)} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-cream-50/20 bg-ink-900/20 text-cream-100 backdrop-blur transition hover:bg-cream-50/15"
          >
            <FiX size={20} />
          </button>
        </aside>
      </div>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-cream-300/90 bg-cream-100/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="-ml-1 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cream-300 bg-cream-50 text-ink-700 shadow-sm transition hover:border-cream-400 hover:bg-cream-200 lg:hidden"
            >
              <FiMenu size={20} />
            </button>
            <p className="hidden min-w-0 truncate text-sm text-ink-500 sm:block">
              Signed in as <span className="font-semibold text-ink-900">{user.email}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="btn-ghost shrink-0 rounded-xl border border-transparent px-3 py-2 transition hover:border-cream-300 hover:bg-cream-50 sm:px-4"
          >
            <FiLogOut aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
            <span className="sm:hidden">Out</span>
          </button>
        </header>
        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10 xl:px-10">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default function AdminGuard({ children }) {
  return (
    <RequireAuth role="admin">
      <AdminShell>{children}</AdminShell>
    </RequireAuth>
  );
}