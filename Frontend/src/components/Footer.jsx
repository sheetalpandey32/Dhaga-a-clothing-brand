
import React from "react";
import Link from "next/link";
import { Bodoni_Moda } from "next/font/google";
import { LuMapPin } from "react-icons/lu";
import { FaPhoneAlt } from "react-icons/fa";

const brandFont = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["600"],
  style: ["italic"],                                        
});

export default function Footer() {
	return (
		<footer className="about-footer bg-[#F5F0E8] px-[6%] py-5 font-[Arial,sans-serif] text-[#3D4A3A]">
			<div className="mx-auto grid max-w-400 grid-cols-1 gap-6 min-[800px]:grid-cols-2 min-[1300px]:grid-cols-[1.2fr_1fr_1fr_1.2fr]">
				<Link href="/" className={`${brandFont.className} mx-auto w-full text-center text-2xl font-extrabold text-inherit no-underline`}>
					Dhaga<span className="text-[#bd6849]">.</span>
				</Link>

				<nav aria-label="Main navigation">
					<h2 className="mb-2 text-xl font-bold">Explore</h2>
					{[["Home", "/"], ["Shop", "/shop"], ["About Us", "/about"], ["Contact", "/contact"]].map(([label, href]) => (
						<a key={label} href={href} className="mb-2 block text-base text-[#3D4A3A] no-underline">{label}</a>
					))}
				</nav>

				<nav aria-label="Support links">
					<h2 className="mb-2 text-xl font-bold">Support</h2>
					{[["FAQ", "/faq"], ["Shipping & Returns", "/shipping"], ["Track Order", "/track-order"], ["Privacy Policy", "/privacy-policy"]].map(([label, href]) => (
						<a key={label} href={href} className="mb-2 block text-base text-[#3D4A3A] no-underline">{label}</a>
					))}
				</nav>

				<section aria-label="Contact information">
					<h2 className="mb-2 text-xl font-bold">Contact</h2>
					<p className="flex items-start gap-2 text-base leading-normal text-[#3D4A3A]">
						<span aria-hidden="true"><LuMapPin size={22} /></span>
						<span>Kathmandu, Nepal</span>
					</p>
					<p className="flex items-start gap-2 text-base leading-normal text-[#3D4A3A]">
						<span aria-hidden="true"><FaPhoneAlt size={22} /></span>
						<a href="tel:+977-0000000000" className="text-base  text-[#3D4A3A] no-underline">+977-9812345678</a>
					</p>
				</section>
			</div>
		</footer>
	);
}

      
