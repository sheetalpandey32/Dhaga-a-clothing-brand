"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { FiInstagram, FiFacebook, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { Logo } from "./Navbar";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      ["Shop", "/#collection"],
      ["Collections", "/#categories"],
      ["Our Story", "/about"],
      ["Contact", "/contact"],
    ],
  },
  {
    title: "Support",
    links: [
      ["FAQ", "/faq"],
      ["Shipping & Returns", "/shipping"],
      ["My Orders", "/account"],
      ["Privacy Policy", "/privacy-policy"],
    ],
  },
];

// Read the year on the client only, so the prerendered shell stays static.
const noop = () => () => {};
function Year() {
  return useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);
}

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="mt-auto border-t border-cream-300 bg-cream-200/60 text-ink-700">
      <div className="container-page grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:py-20">
        <div className="max-w-xs">
          <Logo className="text-3xl" />
          <p className="mt-4 text-sm leading-relaxed text-ink-500">
            Thoughtfully made pieces inspired by the colours, craft and stories of Nepal.
          </p>
          <div className="mt-6 flex gap-3">
            {[
              [FiInstagram, "Instagram", "https://instagram.com"],
              [FiFacebook, "Facebook", "https://facebook.com"],
              [FiMail, "Email", "/contact"],
            ].map(([Icon, label, href]) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full border border-cream-400 text-ink-700 transition hover:border-brand-800 hover:bg-brand-800 hover:text-cream-50"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="eyebrow mb-5 text-ink-500">{col.title}</h2>
            <ul className="space-y-3">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="link-underline text-[15px] text-ink-700 transition hover:text-brand-800">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <section aria-label="Contact information">
          <h2 className="eyebrow mb-5 text-ink-500">Visit us</h2>
          <ul className="space-y-4 text-[15px]">
            <li className="flex gap-3">
              <FiMapPin className="mt-1 shrink-0 text-clay-500" />
              <span>Kathmandu, Nepal<br /><span className="text-sm text-ink-500">Every day · 10 AM – 7 PM</span></span>
            </li>
            <li className="flex gap-3">
              <FiPhone className="mt-1 shrink-0 text-clay-500" />
              <a href="tel:+9779812345678" className="transition hover:text-brand-800">+977 981-2345678</a>
            </li>
          </ul>
        </section>
      </div>

      <div className="border-t border-cream-300">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-ink-500 sm:flex-row">
          <p>© <Year /> Dhaga. Made with care in Nepal.</p>
          <p className="tracking-wide">Free delivery in Nepal on orders over Rs. 5,000</p>
        </div>
      </div>
    </footer>
  );
}
