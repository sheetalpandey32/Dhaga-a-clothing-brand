"use client";

import ThemeToggle from "@/src/components/ThemeToggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiGrid, FiLogOut, FiMenu, FiSearch, FiShoppingCart, FiUser, FiX } from "react-icons/fi";
import { useAuth } from "@/src/hooks/useAuth.js";
import {useCart} from "../hooks/useCart.js";

const NAV_LINKS = [
  { label: "Shop", href: "/#collection" },
  { label: "Collections", href: "/#categories" },
  { label: "Our Story", href: "/about" },
  
];

export function Logo({ className = "" }) {
  return (
    <Link
      href="/"
      aria-label="Dhaga home"
      className={`font-logo text-[32px] gap-40 italic leading-none text-link ${className}`}
    >
      Dhaga<span className="text-clay-500">.</span>
    </Link>
  );
}

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "U";

function UserMenu() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-cream-400 bg-surface/70 py-1 pl-1 pr-3 text-sm font-medium text-ink-900 transition hover:border-brand-700"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-800 text-xs font-semibold text-on-brand">
          {initials(user.name)}
        </span>
        <span className="hidden max-w-28 truncate sm:inline">{user.name.split(" ")[0]}</span>
        <FiChevronDown className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-3 w-64 origin-top-right animate-rise overflow-hidden rounded-2xl border border-cream-300 bg-surface shadow-lift"
        >
          <div className="border-b border-cream-200 px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
            <p className="truncate text-xs text-ink-500">{user.email}</p>
          </div>
          <div className="p-1.5">
            <MenuLink href="/account" icon={FiUser} onClick={() => setOpen(false)}>
              My account
            </MenuLink>
            {isAdmin && (
              <MenuLink href="/admin" icon={FiGrid} onClick={() => setOpen(false)}>
                Admin dashboard
              </MenuLink>
            )}
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-clay-700 transition hover:bg-clay-50"
            >
              <FiLogOut /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuLink({ href, icon: Icon, children, onClick }) {
  return (
    <Link
      role="menuitem"
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-700 transition hover:bg-cream-100"
    >
      <Icon /> {children}
    </Link>
  );
}

export default function Navbar() {
  const { user, loading, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  if (pathname?.startsWith("/admin")) return null; // admin has its own chrome

  const close = () => setMobileOpen(false);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? "border-cream-300/80 bg-cream-100/85 shadow-[0_1px_0_rgb(0_0_0/0.02)] backdrop-blur-xl"
          : "border-transparent bg-cream-100"
      }`}
    >
      {/*
        Mobile: simple flex row (hamburger + logo on the left, actions on the right).
        Desktop (md+): 3-column grid [1fr auto 1fr] so the links sit in the true center
        and the logo→links gap always equals the links→actions gap.
      */}
      <nav
        aria-label="Main navigation"
        className="container-page flex h-16 items-center justify-between gap-6 md:grid md:h-20 md:grid-cols-[1fr_auto_1fr] md:gap-16"
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="-ml-2 grid h-10 w-10 place-items-center rounded-full text-ink-900 transition hover:bg-cream-200 md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <FiMenu size={22} />
          </button>
          <Logo />
        </div>

        <ul className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`link-underline text-lg font-medium tracking-wide transition-colors hover:text-link ${
                  pathname === link.href ? "text-link after:w-full" : "text-ink-700"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex min-w-10 items-center justify-end gap-5">
          <Link
            href="/search"
            aria-label="Search"
            className="grid h-10 w-10 place-items-center rounded-full text-ink-900 transition hover:bg-cream-200 hover:text-link"
          >
            <FiSearch size={22} />
          </Link>
          <ThemeToggle />
          <Link
            href="/cart"
            aria-label="Cart"
            className="relative grid h-10 w-10 place-items-center rounded-full text-ink-900 transition hover:bg-cream-200 hover:text-link"
          >
            <FiShoppingCart size={22} />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-brand-800 px-1 text-[11px] text-on-brand">
                {count}
              </span>
            )}
          </Link>
          {loading ? (
            <span className="h-10 w-24 animate-pulse rounded-full bg-cream-200" aria-hidden="true" />
          ) : user ? (
            <UserMenu />
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-base font-medium text-ink-700 transition hover:text-link sm:inline"
              >
                Sign in
              </Link>
              <Link href="/signup" className="btn-primary hidden px-6 py-4 sm:inline-flex">
                Join Dhaga
              </Link>
              <Link
                href="/login"
                aria-label="Sign in"
                className="grid h-10 w-10 place-items-center rounded-full border border-cream-400 text-ink-900 sm:hidden"
              >
                <FiUser size={18} />
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${mobileOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!mobileOpen}
      >
        <div
          className={`absolute inset-0 bg-ink-900/40 backdrop-blur-sm transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={close}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-[84%] max-w-sm flex-col bg-cream-50 shadow-lift transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          aria-label="Mobile menu"
          inert={!mobileOpen}
        >
          <div className="flex h-16 items-center justify-between border-b border-cream-200 px-5">
            <Logo />
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-cream-200"
            >
              <FiX size={22} />
            </button>
          </div>

          <ul className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className="block rounded-xl px-4 py-3.5 font-serif text-2xl text-ink-900 transition hover:bg-cream-200"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="space-y-3 border-t border-cream-200 p-5">
            {user ? (
              <>
                <div className="mb-2 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-800 text-sm font-semibold text-on-brand">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-ink-500">{user.email}</p>
                  </div>
                </div>
                <Link href={isAdmin ? "/admin" : "/account"} onClick={close} className="btn-primary w-full">
                  {isAdmin ? "Admin dashboard" : "My account"}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    logout();
                  }}
                  className="btn-ghost w-full"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/signup" onClick={close} className="btn-primary w-full">
                  Create account
                </Link>
                <Link href="/login" onClick={close} className="btn-ghost w-full">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </header>
  );
}