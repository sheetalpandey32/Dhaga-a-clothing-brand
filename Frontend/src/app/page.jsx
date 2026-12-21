"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { isSoldOut } from "@/src/services/stock";

// how many products the home page shows before "View all"
const HOME_LIMIT = 6;

const categories = [
	{ name: "Everyday", subtitle: "Good things, made for every day", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85", number: "01" },
	{ name: "Celebration", subtitle: "A little colour. A lot of feeling.", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85", number: "02" },
	{ name: "Outerwear", subtitle: "Layers for the long way home", image: "https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=1000&q=85", number: "03" },
];

/* Backend origin, e.g. http://localhost:5000 (strips a trailing /api) */
const backendOrigin = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/?$/, "");

/* Works for both full URLs and backend paths like /upload/file.jpg */
const getImageSrc = (imageUrl) => {
	if (!imageUrl) return null;
	if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
	return `${backendOrigin}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
};

/* Reusable class groups */
const serif = "font-serif";
const eyebrow = "text-md uppercase italic tracking-[.22em] text-[#C0562F]";
const button =
	"mt-5 inline-flex cursor-pointer items-center gap-6 border-0 bg-[#c67855] px-5 py-[15px] text-sm uppercase tracking-[.14em] text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#a85e42]";
const filterBase =
  "w-full cursor-pointer rounded-lg border-2 border-[#2a1a12] bg-white px-4 py-2 text-md font-semibold text-[#2a1a12] " +
  " transition-all duration-150 " +
  "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#fbe9df]  " +
  "active:translate-x-[3px] active:translate-y-[3px] active:shadow-none " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C0562F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f2ea]";

export default function Home() {
	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [gender, setGender] = useState("All");
	const [category, setCategory] = useState("All");
	const [size, setSize] = useState("All sizes");
	const [sort, setSort] = useState("featured");

	useEffect(() => {
		const fetchProducts = async () => {
			try {
				const res = await axios.get(
					`${process.env.NEXT_PUBLIC_API_URL}/product`
				);
				setProducts(res.data.products || []);
			} catch (error) {
				console.error(error);
			} finally {
				setLoading(false);
			}
		};
		fetchProducts();
	}, []);

	const visibleProducts = useMemo(() => {
		const filtered = products.filter((product) => {
			/* Unisex shows under both genders. Products without variants
			   are not hidden by the size filter. */
			const matchesGender =
				gender === "All" || !product.gender || [gender.toLowerCase(), "unisex"].includes(product.gender);
			const matchesCategory =
				category === "All" ||
				(product.categoryName || "").toLowerCase() === category.toLowerCase();
			const matchesSize =
				size === "All sizes" ||
				!Array.isArray(product.sizes) ||
				product.sizes.includes(size);
			return matchesGender && matchesCategory && matchesSize;
		});
		if (sort === "low") filtered.sort((a, b) => Number(a.price) - Number(b.price));
		if (sort === "high") filtered.sort((a, b) => Number(b.price) - Number(a.price));
		return filtered;
	}, [products, gender, category, size, sort]);

	return (
		<main className="bg-cream-100 text-ink-900">
			<div className="bg-brand-800 px-6 py-4 text-center text-[15px] uppercase tracking-[.16em] text-cream-100 sm:text-md">
				Free delivery in Nepal on orders over Rs. 5,000
			</div>

			<section className="relative mx-3 flex min-h-138 items-center overflow-hidden bg-[#48584a] text-white md:mx-5 md:min-h-153" id="home">
				<div
					className="absolute inset-0 bg-cover bg-position-[center_38%] animate-fade"
					style={{
						backgroundImage:
							"linear-gradient(90deg, rgba(20,33,27,.77) 0%, rgba(20,33,27,.48) 45%, rgba(20,33,27,.03) 100%), url('https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2000&q=90')",
					}}
				/>
				<div className="relative z-10 max-w-5xl animate-rise px-[8%] py-20">
					<div className={eyebrow}>A little bit of home, wherever you go</div>
					<h1 className={`${serif} mt-4 text-[clamp(44px,7vw,82px)] font-medium leading-[1.05]`}>
						Made with care.<br />Made for you.
					</h1>
					<p className="mt-5 max-w-lg text-md leading-[1.8] text-[#eee8dc] md:text-base">
						Thoughtfully made pieces inspired by the colours, craft, and stories of Nepal.
					</p>
					<a className={button} href="#shop">Discover the collection <span>→</span></a>
				</div>

				<div className="absolute bottom-9 right-[4%] text-[9px] uppercase tracking-[.2em] text-[#eee8dc] [writing-mode:vertical-rl]">
					Made with care in Nepal · Since 2020
				</div>
			</section>

			<section className="px-5 pb-18 pt-24 text-center " id="shop">
				<div className={eyebrow}>A little bit of home, wherever you go</div>
				<h2 className={`${serif} mt-2 text-[clamp(32px,4vw,48px)] font-medium leading-[1.15]`}>Find your kind of Dhaga.</h2>
				<p className="mx-auto mt-3.5 max-w-140 text-md leading-[1.8] text-ink-500">
					From slow mornings to big celebrations, discover pieces thoughtfully made by the hands and stories of Nepal.
				</p>
			</section>

			<section className="grid scroll-mt-24 grid-cols-1 gap-5 px-[5%] md:grid-cols-3 md:px-[7%]" aria-label="Shop by category" id="categories">
				{categories.map((item) => (
					<a
						className="group relative min-h-84 overflow-hidden bg-[#637064] text-white md:min-h-98"
						href="#collection"
						key={item.name}
						onClick={() => setCategory(item.name)}
					>
						<div
							className="absolute inset-0 bg-cover bg-center transition-transform duration-600 group-hover:scale-105"
							style={{ backgroundImage: `linear-gradient(0deg, rgba(20,25,20,.68), transparent 65%), url('${item.image}')` }}
						/>
						<div className="absolute bottom-7 left-7 right-5">
							<small className="tracking-[.16em] text-gold-300">{item.number} / SHOP BY CATEGORY</small>
							<h3 className={`${serif} mb-2 mt-3 text-[31px] font-medium`}>{item.name}</h3>
							<p className="m-0 text-md text-[#eee]">{item.subtitle}</p>
						</div>
						<span className="absolute bottom-7 right-7 text-[22px]">↗</span>
					</a>
				))}
			</section>

			<section className="scroll-mt-20 px-[5%] pb-19 pt-19 md:px-[7%] md:pb-23 md:pt-27" id="collection">
				<div className="mb-7 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
					<div>
						<div className={eyebrow}>Made for your everyday</div>
						<h2 className={`${serif} mt-2 text-[clamp(32px,4vw,48px)] font-medium leading-[1.15]`}>Pieces to keep close.</h2>
					</div>
					<div
						className="grid w-full grid-cols-2 gap-3 rounded-xl border-2 border-[#2a1a12] bg-[#f5f2ea] p-3 shadow-[6px_6px_0_0_#C0562F] sm:w-auto sm:grid-flow-col sm:auto-cols-max sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none"
						aria-label="Filter products"
					>
						{["All", "Women", "Men"].map((item) => (
							<button
								key={item}
								className={`${filterBase} ${gender === item ? "bg-brand-900 text-gold-900  -translate-x-0.5 -translate-y-0.5" : ""}`}
								onClick={() => setGender(item)}
							>
								{item}
							</button>
						))}

						<div className="relative">
							<select
								className={`${filterBase} appearance-none pr-9`}
								aria-label="Filter by size"
								value={size}
								onChange={(event) => setSize(event.target.value)}
							>
								<option>All sizes</option>
								{["S", "M", "L", "XL"].map((item) => <option key={item}>{item}</option>)}
							</select>
							<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#C0562F]">▼</span>
						</div>

						<div className="relative">
							<select
								className={`${filterBase} appearance-none pr-9`}
								aria-label="Sort by price"
								value={sort}
								onChange={(event) => setSort(event.target.value)}
							>
								<option value="featured">Featured</option>
								<option value="low">Price: low to high</option>
								<option value="high">Price: high to low</option>
							</select>
							<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#C0562F]">▼</span>
						</div>
					</div>
				</div>

				{category !== "All" && (
					<button className={`${filterBase} mb-5 border-brand-800 text-white`} onClick={() => setCategory("All")}>
						Category: {category} ×
					</button>
				)}

				<div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 md:gap-y-9">
					{loading ? (
						<div className="col-span-full py-15 text-center text-[#777]">
							Loading pieces...
						</div>
					) : visibleProducts.length ? (
						visibleProducts.slice(0, HOME_LIMIT).map((product) => {
							const imageSrc = getImageSrc(product.imageUrl);
							return (
								<article className="group" key={product.id}>
									<Link href={`/product/${product.id}`} className="block">
									<div className="relative h-58 overflow-hidden bg-[#e8e4da] min-[420px]:h-73 md:h-95">
										{imageSrc ? (
											<Image
												src={imageSrc}
												alt={product.name}
												fill
												sizes="(max-width: 760px) 50vw, 33vw"
												unoptimized
												className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
											/>
										) : (
											<div className="h-full w-full bg-[#e8e4da]" />
										)}
										{isSoldOut(product) && (
											<span className="absolute bottom-3 left-3 rounded bg-black/75 px-3 py-1.5 text-xs uppercase tracking-widest text-white">
												Out of stock
											</span>
										)}
										{product.tag && (
											<span className="absolute left-4 top-4 bg-cream-100 px-2.5 py-2 text-[14px] uppercase tracking-widest">
												{product.tag}
											</span>
										)}
									</div>
									<div className="flex justify-between gap-3 pt-4">
										<div>
											<h3 className="mb-1.5 mt-0 text-[13px] font-medium">{product.name}</h3>
											<p className="m-0 text-[15px] text-[#85857c]">
												{product.gender ? `${product.gender} · ` : ""}{product.categoryName}
											</p>
										</div>
										<div className="whitespace-nowrap text-md">
											Rs. {Number(product.price).toLocaleString()}
											{product.oldPrice && (
												<span className="ml-2 text-ink-400 line-through">
													{Number(product.oldPrice).toLocaleString()}
												</span>
											)}
										</div>
									</div>
									</Link>
								</article>
							);
						})
					) : (
						<div className="col-span-full py-15 text-center text-[#777]">
							No pieces match those filters. Try another size or category.
						</div>
					)}
				</div>

				{!loading && products.length > HOME_LIMIT && (
					<div className="mt-10 flex justify-center">
						<Link href="/product" className="group inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[.14em]">
							View all products
							<span className="grid h-12 w-12 place-items-center rounded-full bg-brand-800 text-cream-50 transition group-hover:translate-x-1">
								<FiArrowRight size={20} aria-hidden="true" />
							</span>
						</Link>
					</div>
				)}
			</section>

			<section className="grid min-h-105 grid-cols-1 bg-[#d9e0d4] md:grid-cols-2">
				<div
					className="min-h-75 bg-cover bg-center md:min-h-88"
					style={{ backgroundImage: "url('https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=1200&q=85')" }}
					role="img"
					aria-label="A look from the Pahilo collection"
				/>
				<div className="self-center px-[8%] py-12 md:px-[11%] md:py-14">
					<div className={eyebrow}>A little more reason to love it</div>
					<h2 className={`${serif} my-4 text-[clamp(38px,5vw,59px)] font-medium leading-[1.05]`}>
						Good finds.<br />Better prices.
					</h2>
					<p className="max-w-98 text-sm leading-[1.8] text-[#62685e]">
						Give considered pieces a second look. Shop the Pahilo sale: limited favourites, made to be worn for a long time.
					</p>
					<a
						className={`${button} bg-brand-800 hover:bg-[#1c2d25]`}
						href="#collection"
						onClick={() => { setGender("All"); setCategory("All"); }}
					>
						Shop sale pieces <span>→</span>
					</a>
				</div>
			</section>

			<section className="grid grid-cols-1 items-center gap-8 px-[6%] py-19 md:grid-cols-2 md:gap-[9%] md:px-[7%] md:py-25" id="story">
				<div>
					<div className={eyebrow}>Come say namaste</div>
					<h2 className={`${serif} my-3.5 text-[clamp(36px,4vw,50px)] font-medium leading-[1.12]`}>
						Find us in<br />the heart of Kathmandu.
					</h2>
					<p className="text-[13px] leading-[1.9] text-[#72736a]">
						Drop by, take your time, and find the piece that feels like yours. Our little store is always better with you in it.
					</p>
					<div className="my-6 border-y border-[#d9d7cf] py-4 text-xs leading-[1.8]">
						<strong>Dhaga</strong><br />
						Kathmandu, Nepal<br />
						Every day · 10:00 AM – 7:00 PM
					</div>
					<a className={button} href="https://maps.google.com/?q=Jhamsikhel+Lalitpur+Nepal" target="_blank" rel="noreferrer">
						Get directions <span>↗</span>
					</a>
				</div>
				<a
					className="grid min-h-68 place-items-center bg-cover bg-center text-center text-white md:min-h-83"
					style={{
						backgroundImage:
							"linear-gradient(135deg, rgba(38,61,50,.83), rgba(38,61,50,.3)), url('https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85')",
					}}
					href="https://maps.google.com/?q=Jhamsikhel+Lalitpur+Nepal"
					target="_blank"
					rel="noreferrer"
				>
					<div>
						<div className="text-[34px]">⌖</div>
						<strong className={`${serif} my-2 block text-[23px] font-medium`}>Dhaga</strong>
						<span className="text-[10px] uppercase tracking-[.12em]">Kathmandu, nepal · View map ↗</span>
					</div>
				</a>
			</section>
		</main>
	);
}