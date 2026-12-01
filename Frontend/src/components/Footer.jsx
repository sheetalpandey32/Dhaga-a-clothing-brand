
import React from "react";
import Link from "next/link";
import { Bodoni_Moda } from "next/font/google";

const brandFont = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["600"],
  style: ["italic"],                                        
});

export default function Footer() {
	return (
		<footer className="about-footer bg-gray-900 px-[6%] py-10 font-[Arial,sans-serif] text-[#FCEED1]">
			<div className="mx-auto grid max-w-400 grid-cols-1 gap-15 min-[800px]:grid-cols-2 min-[1300px]:grid-cols-[1.2fr_1fr_1fr_1.2fr]">
				<Link href="/" className={`${brandFont.className} mx-auto text-3xl justify-items-center font-extrabold text-inherit no-underline`}>Clothza</Link>

				<nav aria-label="Main navigation">
					<h2 className="mb-4 text-2xl font-bold">Explore</h2>
					{[["Home", "/"], ["Shop", "/shop"], ["About Us", "/about"], ["Contact", "/contact"]].map(([label, href]) => (
						<a key={label} href={href} className="mb-3 block text-xl  text-[#FCEED1] no-underline">{label}</a>
					))}
				</nav>

				<nav aria-label="Support links">
					<h2 className="mb-4 text-2xl font-bold">Support</h2>
					{[["FAQ", "/faq"], ["Shipping", "/shipping"], ["Track Order", "/track-order"], ["Privacy Policy", "/privacy-policy"]].map(([label, href]) => (
						<a key={label} href={href} className="mb-3 block text-xl  text-[#FCEED1] no-underline">{label}</a>
					))}
				</nav>

				<section aria-label="Contact information">
					<h2 className="mb-4 text-2xl font-bold">Contact</h2>
					<p className="flex items-start gap-2.5 text-xl leading-normal text-[#FCEED1]">
						<span aria-hidden="true">📍</span>
						<span>Kathmandu, Nepal</span>
					</p>
					<p className="flex items-start gap-2.5 text-xl leading-normal text-[#FCEED1]">
						<span aria-hidden="true">☎</span>
						<a href="tel:+977-0000000000" className="text-xl font-bold text-[#FCEED1] no-underline">+977-9812345678</a>
					</p>
				</section>
			</div>
		</footer>
	);
}

      
