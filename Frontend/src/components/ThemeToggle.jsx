"use client";

import { FiMoon, FiSun } from "react-icons/fi";

const KEY = "dhaga-theme";

// The "dark" class on <html> is set before first paint by the script in layout.js.
export default function ThemeToggle({ className = "" }) {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(KEY, dark ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      className={`grid h-10 w-10 place-items-center rounded-full text-ink-900 transition hover:bg-cream-200 hover:text-link ${className}`}
    >
      {/* both icons are in the page, CSS shows the right one, so there is no flash on load */}
      <FiMoon size={21} className="dark:hidden" />
      <FiSun size={21} className="hidden dark:block" />
    </button>
  );
}
