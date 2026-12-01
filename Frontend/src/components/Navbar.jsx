"use client";

import Link from "next/link";
import { Bodoni_Moda } from "next/font/google";
import { useEffect, useRef } from "react";

const brandFont = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["600"],
  style: ["italic"],
});

const Icon = ({ children }) => (
	<svg
		aria-hidden="true"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.7"
		strokeLinecap="round"
		strokeLinejoin="round"
		width="22"
		height="22"
	>
		{children}
	</svg>
);

export default function Navbar() {
	const productsMenuRef = useRef(null);

	useEffect(() => {
		const closeProductsMenu = (event) => {
			if (!productsMenuRef.current?.contains(event.target)) {
				productsMenuRef.current?.removeAttribute("open");
			}
		};

		document.addEventListener("pointerdown", closeProductsMenu);
		return () => document.removeEventListener("pointerdown", closeProductsMenu);
	}, []);

	return (
		<header
			style={{
				backgroundColor: "#191919",
				borderBottom: "1px solid #e8e5e1",
				fontFamily: "Arial, sans-serif",
			}}
		>
			<nav
				aria-label="Main navigation"
				className="max-w-300 min-h-10 mx-auto px-6 flex items-center justify-between gap-16"
			>
				<Link
                href="/"
              aria-label="Clothza"
              className={`${brandFont.className} -ml-60 text-2xl text-[#FCEED1] `}
               >
                 Clothza
                 </Link>
                
				<div className="flex flex-1 gap-10  items-center justify-center max-w-300 min-h-20">
					<Link href="/product" aria-label="Shop" className="relative text-2xl text-[#FCEED1] font-medium after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-linear-to-r after:from-[#CD9575] after:to-[#FCEED1] after:transition-all after:duration-300 after:content-[''] hover:after:w-full focus-visible:after:w-full">
						Shop
					</Link>
					<Link href="/contact" aria-label="contact" className="relative text-2xl text-[#FCEED1] font-medium after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-linear-to-r after:from-[#CD9575] after:to-[#FCEED1] after:transition-all after:duration-300 after:content-[''] hover:after:w-full focus-visible:after:w-full">
						Contact
					</Link>
					<details ref={productsMenuRef} className="group relative">
						<summary className="relative flex cursor-pointer list-none items-center gap-2 text-2xl font-medium after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-linear-to-r after:from-[#CD9575] after:to-[#FCEED1] after:transition-all after:duration-300 after:content-[''] hover:after:w-full focus-visible:after:w-full group-open:after:w-full" style={{ color: "#FCEED1" }}>
							<Link
								href="/category"
								className="transition-all duration-300 ease-out hover:-translate-y-0.5 group-open:translate-y-0"
							>
								All Products
							</Link>
							<svg
								aria-hidden="true"
								viewBox="0 0 20 20"
								fill="none"
								stroke="#ffffff"
								strokeWidth="1.8"
								className="h-6 w-5 transition-transform duration-300 ease-out group-open:rotate-180 group-open:scale-110"
							>
								<path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
							</svg>
						</summary>
						<div className="invisible pointer-events-none absolute left-0 top-full z-10 mt-3 flex min-w-52 origin-top translate-y-3 scale-95 flex-col gap-1 rounded-xl border p-2 opacity-0 shadow-xl transition-all duration-300 ease-out group-open:visible group-open:pointer-events-auto group-open:translate-y-0 group-open:scale-100 group-open:opacity-100" style={{ backgroundColor: "#191919", borderColor: "#3a3732" }}>
							{["T-Shirts", "Dresses", "Buttoms", "Jackets", "Sweaters"].map((product, index) => (
								<Link
									key={product}
									href="/category"
									className="relative translate-y-2 rounded-lg px-3 py-2 text-base opacity-0 transition-all duration-300 ease-out hover:bg-white/10 group-open:translate-y-0 group-open:opacity-100 after:absolute after:bottom-1 after:left-3 after:h-0.5 after:w-0 after:bg-linear-to-r after:from-[#ea671b] after:to-[#FCEED1] after:transition-all after:duration-300 after:content-[''] hover:after:w-[calc(100%-1.5rem)] focus-visible:after:w-[calc(100%-1.5rem)]"
									style={{
										color: "#FCEED1",
										textDecoration: "none",
										transitionDelay: `group-open:${index * 50}ms`,
									}}
								>
									{product}
								</Link>
							))}
						</div>
					</details>
				   
                </div>
                
				<div className="-mr-80 flex items-center gap-8">
					<Link href="/search" aria-label="Search" className="transition-colors hover:bg-gray-700 focus-visible:bg-gray-700" style={iconLinkStyle}>
						<Icon>
							<circle cx="10.8" cy="10.8" r="6.3" />
							<path d="m15.5 15.5 4.2 4.2" />
						</Icon>
					</Link>
					<Link href="/cart" aria-label="Shopping cart" className="transition-colors hover:bg-gray-700 focus-visible:bg-gray-700" style={iconLinkStyle}>
						<Icon>
							<path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.9-1.5L21 8H6" />
							<circle cx="9.5" cy="19" r="1" />
							<circle cx="17.5" cy="19" r="1" />
						</Icon>
					</Link>
					<Link href="/login" aria-label="Log in" className="transition-colors hover:bg-gray-700 focus-visible:bg-gray-700" style={iconLinkStyle}>
						<Icon>
							<circle cx="12" cy="8" r="3.2" />
							<path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
						</Icon>
					</Link>
				</div>
			</nav>
		</header>
	);
}

const iconLinkStyle = {
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
	width: "42px",
	height: "42px",
	border: "1px solid #ffffff",
	borderRadius: "50%",
	color: "#ffffff",
	textDecoration: "none",
};
