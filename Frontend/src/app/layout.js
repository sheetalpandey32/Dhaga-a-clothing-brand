import { Bodoni_Moda, DM_Sans, Geist_Mono, Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import Providers from "@/src/context/provide";
import "./globals.css";
import Navbar from "@/src/components/Navbar";
import Footer from "@/src/components/Footer";

// Runs before the page is painted, so dark mode users never see a white flash.
const themeScript = `try{var t=localStorage.getItem("dhaga-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["600"],
  style: ["italic"],
  display: "swap",
});
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: {
    default: "Dhaga — Made with care in Nepal",
    template: "%s · Dhaga",
  },
  description: "Thoughtfully made clothing inspired by the colours, craft and stories of Nepal.",
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#263d32" },
    { media: "(prefers-color-scheme: dark)", color: "#141711" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${playfair.variable} ${bodoni.variable} ${geistMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Providers>
          <Suspense>
            <Navbar />
          </Suspense>
          <div className="flex-1">{children}</div>
          <Suspense>
            <Footer />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
