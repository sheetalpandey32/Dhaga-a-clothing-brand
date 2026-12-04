"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

const products = [
	{ id: 1, name: "Dharan Dhaka Shirt", category: "Everyday", gender: "Men", price: 2850, oldPrice: 3500, sizes: ["S", "M", "L", "XL"], image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85", tag: "Bestseller" },
	{ id: 2, name: "Pahad Handwoven Jacket", category: "Outerwear", gender: "Women", price: 4900, oldPrice: 6200, sizes: ["S", "M", "L"], image: "https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=85", tag: "-20%" },
	{ id: 3, name: "Kathmandu Everyday Tee", category: "Everyday", gender: "Men", price: 1450, oldPrice: null, sizes: ["S", "M", "L", "XL"], image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85", tag: "New" },
	{ id: 4, name: "Maya Wrap Dress", category: "Celebration", gender: "Women", price: 4200, oldPrice: 5200, sizes: ["S", "M", "L"], image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=85", tag: "-19%" },
	{ id: 5, name: "Himalayan Utility Overshirt", category: "Outerwear", gender: "Men", price: 3800, oldPrice: null, sizes: ["M", "L", "XL"], image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85", tag: "Made in Nepal" },
	{ id: 6, name: "Aama's Garden Blouse", category: "Celebration", gender: "Women", price: 3100, oldPrice: 3900, sizes: ["S", "M", "L"], image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=85", tag: "-20%" },
];

const categories = [
	{ name: "Everyday", subtitle: "Good things, made for every day", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85", number: "01" },
	{ name: "Celebration", subtitle: "A little colour. A lot of feeling.", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85", number: "02" },
	{ name: "Outerwear", subtitle: "Layers for the long way home", image: "https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=1000&q=85", number: "03" },
];

export default function Home() {
	const [gender, setGender] = useState("All");
	const [category, setCategory] = useState("All");
	const [size, setSize] = useState("All sizes");
	const [sort, setSort] = useState("featured");

	const visibleProducts = useMemo(() => {
		const filtered = products.filter((product) =>
			(gender === "All" || product.gender === gender) &&
			(category === "All" || product.category === category) &&
			(size === "All sizes" || product.sizes.includes(size))
		);
		if (sort === "low") filtered.sort((a, b) => a.price - b.price);
		if (sort === "high") filtered.sort((a, b) => b.price - a.price);
		return filtered;
	}, [gender, category, size, sort]);

	return (
		<main>
			<style jsx global>{`
				@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');
				* { @apply box-border; }
				html { @apply scroll-smooth; }
				body { @apply m-0 bg-[#f7f5ef] text-[#24251f] font-sans; }
				a { @apply text-inherit no-underline; }
				button, select { @apply font-inherit; }
				.announcement { background: #263d32; color: #f5f0e5; text-align: center; padding: 10px 16px; font-size: 11px; letter-spacing: .13em; text-transform: uppercase; }
				.nav { height: 78px; display: flex; align-items: center; justify-content: space-between; padding: 0 7%; background: #f7f5ef; position: relative; z-index: 3; }
				.brand { font: 600 26px 'Playfair Display', serif; letter-spacing: .02em; }
				.brand span { color: #bd6849; }
				.navlinks { display: flex; gap: 34px; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; }
				.navlinks a:hover, .nav-action:hover { color: #bd6849; }
				.nav-action { border: 0; background: transparent; font-size: 12px; cursor: pointer; }
				.hero { min-height: 610px; margin: 0 20px; position: relative; overflow: hidden; display: flex; align-items: center; background: #48584a; color: white; }
				.hero:before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(20,33,27,.77) 0%, rgba(20,33,27,.48) 45%, rgba(20,33,27,.03) 100%), url('https://images.unsplash.com/photo-153910○9136881-3be0616acf4b?auto=format&fit=crop&w=2000&q=90') center 38% / cover; animation: reveal 1.2s ease both, drift 18s ease-in-out infinite alternate; }
				.hero-content { position: relative; max-width: 620px; padding: 70px 0 70px 10%; animation: rise .9s .15s both; }
				.eyebrow { font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: #d7b58b; }
				h1, h2, h3, p { margin-top: 0; }
				.hero h1 { font: 500 clamp(48px, 7vw, 82px)/1.02 'Playfair Display', serif; margin: 22px 0; }
				.hero p { color: #e2e4dc; font-size: 15px; line-height: 1.8; max-width: 390px; }
				.button { display: inline-flex; align-items: center; gap: 24px; padding: 15px 20px; background: #c67855; color: white; border: 0; margin-top: 20px; text-transform: uppercase; font-size: 10px; letter-spacing: .14em; cursor: pointer; transition: background .2s, transform .2s; }
				.button:hover { background: #a85e42; transform: translateY(-2px); }
				.hero-note { position: absolute; right: 4%; bottom: 30px; writing-mode: vertical-rl; font-size: 9px; letter-spacing: .2em; text-transform: uppercase; color: #eee8dc; }
				.intro { padding: 95px 20px 70px; text-align: center; }
				.intro h2, .section-title { font: 500 clamp(32px, 4vw, 48px)/1.15 'Playfair Display', serif; }
				.intro p { max-width: 560px; margin: 14px auto 0; color: #74756c; font-size: 14px; line-height: 1.8; }
				.categories { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; padding: 0 7%; }
				.category-card { min-height: 390px; position: relative; overflow: hidden; color: white; background: #637064; }
				.category-card:before { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, rgba(20,25,20,.68), transparent 65%), var(--img) center / cover; transition: transform .6s; }
				.category-card:hover:before { transform: scale(1.05); }
				.category-copy { position: absolute; bottom: 25px; left: 25px; right: 20px; }
				.category-copy small { color: #e0c29e; letter-spacing: .16em; }
				.category-copy h3 { font: 500 31px 'Playfair Display', serif; margin: 9px 0 5px; }
				.category-copy p { margin: 0; font-size: 12px; color: #eee; }
				.category-arrow { position: absolute; right: 25px; bottom: 27px; font-size: 22px; }
				.collection { padding: 105px 7% 90px; }
				.section-head { display: flex; align-items: end; justify-content: space-between; gap: 24px; margin-bottom: 28px; }
				.section-title { margin: 8px 0 0; }
				.filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
				.filter-button, .filters select { background: transparent; border: 1px solid #d8d6cd; border-radius: 0; color: #4a4b43; padding: 10px 13px; font-size: 11px; cursor: pointer; }
				.filter-button.active { background: #263d32; border-color: #263d32; color: white; }
				.filters select { outline: none; }
				.product-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 35px 18px; }
				.product-image { height: 380px; position: relative; overflow: hidden; background: #e8e4da; }
				.product-image img { width: 100%; height: 100%; object-fit: cover; transition: transform .5s; }
				.product-card:hover .product-image img { transform: scale(1.04); }
				.tag { position: absolute; top: 13px; left: 13px; background: #f7f5ef; padding: 7px 10px; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; }
				.product-info { display: flex; justify-content: space-between; gap: 12px; padding-top: 13px; }
				.product-info h3 { font-size: 13px; font-weight: 500; margin: 0 0 6px; }
				.product-info p { color: #85857c; font-size: 11px; margin: 0; }
				.price { white-space: nowrap; font-size: 12px; }
				.old-price { color: #98978e; text-decoration: line-through; margin-left: 5px; }
				.empty { grid-column: 1/-1; text-align: center; padding: 60px 0; color: #777; }
				.sale { background: #d9e0d4; display: grid; grid-template-columns: 1fr 1fr; min-height: 420px; }
				.sale-image { background: url('https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=1200&q=85') center / cover; min-height: 350px; }
				.sale-copy { align-self: center; padding: 55px 11%; }
				.sale-copy h2 { font: 500 clamp(38px, 5vw, 59px)/1.05 'Playfair Display', serif; margin: 16px 0; }
				.sale-copy p { color: #62685e; font-size: 14px; line-height: 1.8; max-width: 390px; }
				.sale-copy .button { background: #263d32; }
				.location { padding: 100px 7%; display: grid; grid-template-columns: 1fr 1fr; gap: 9%; align-items: center; }
				.location h2 { font: 500 clamp(36px, 4vw, 50px)/1.12 'Playfair Display', serif; margin: 14px 0; }
				.location p { color: #72736a; font-size: 13px; line-height: 1.9; }
				.address { border-top: 1px solid #d9d7cf; border-bottom: 1px solid #d9d7cf; padding: 17px 0; margin: 24px 0; font-size: 12px; line-height: 1.8; }
				.map-card { min-height: 330px; background: linear-gradient(135deg, rgba(38,61,50,.83), rgba(38,61,50,.3)), url('https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85') center / cover; display: grid; place-items: center; color: white; text-align: center; }
				.map-pin { font-size: 34px; }
				.map-card strong { display: block; font: 500 23px 'Playfair Display', serif; margin: 8px 0; }
				.map-card span { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; }
				footer { background: #263d32; color: #f7f5ef; padding: 45px 7%; display: flex; justify-content: space-between; gap: 25px; align-items: center; }
				footer p { margin: 5px 0 0; color: #c5cabe; font-size: 11px; }
				.footer-links { display: flex; gap: 24px; font-size: 11px; }
				@keyframes rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
				@keyframes reveal { from { opacity: .4; } to { opacity: 1; } }
				@keyframes drift { from { background-position: center 38%; } to { background-position: center 48%; } }
				@media (max-width: 760px) {
					.nav { height: 68px; padding: 0 5%; }.navlinks { gap: 13px; font-size: 9px; }.nav-action { display: none; }
					.hero { min-height: 550px; margin: 0 10px; }.hero-content { padding-left: 8%; padding-right: 7%; }.hero:before { background-position: 58% center; }
					.categories { grid-template-columns: 1fr; padding: 0 5%; }.category-card { min-height: 330px; }
					.collection { padding: 75px 5%; }.section-head { align-items: start; flex-direction: column; }.product-grid { grid-template-columns: repeat(2, 1fr); gap: 24px 12px; }.product-image { height: 290px; }
					.sale { grid-template-columns: 1fr; }.sale-image { min-height: 300px; }.sale-copy { padding: 45px 8%; }
					.location { padding: 75px 6%; grid-template-columns: 1fr; gap: 30px; }.map-card { min-height: 270px; }
					footer { align-items: flex-start; flex-direction: column; }.footer-links { flex-wrap: wrap; }
				}
				@media (max-width: 420px) { .navlinks { gap: 9px; letter-spacing: 0; }.brand { font-size: 22px; }.product-image { height: 230px; }.filters { gap: 6px; }.filter-button, .filters select { padding: 9px 8px; font-size: 10px; } }
			`}</style>

			<div className="announcement">Free delivery in Nepal on orders over Rs. 5,000</div>
			<header className="nav">
				<a className="brand" href="#home">pahilo<span>.</span></a>
				<nav className="navlinks"><a href="#shop">Shop</a><a href="#collection">New arrivals</a><a href="#story">Our story</a></nav>
				<button className="nav-action" onClick={() => document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" })}>Bag (0) ↗</button>
			</header>

			<section className="hero" id="home">
				<div className="hero-content">
					<div className="eyebrow">Rooted here. Made to go everywhere.</div>
					<h1>Wear your<br />own story.</h1>
					<p>Thoughtful clothing, made in Nepal. Familiar craft, fresh perspective, and pieces that feel like you.</p>
					<a className="button" href="#shop">Discover the collection <span>→</span></a>
				</div>
				<div className="hero-note">Made with care in Nepal · Since 2020</div>
			</section>

			<section className="intro" id="shop">
				<div className="eyebrow">A little bit of home, wherever you go</div>
				<h2>Find your kind of Pahilo.</h2>
				<p>From slow mornings to big celebrations, discover pieces thoughtfully made by the hands and stories of Nepal.</p>
			</section>
			<section className="categories" aria-label="Shop by category">
				{categories.map((item) => (
					<a className="category-card" href="#collection" key={item.name} style={{ "--img": `url('${item.image}')` }} onClick={() => setCategory(item.name)}>
						<div className="category-copy"><small>{item.number} / SHOP BY CATEGORY</small><h3>{item.name}</h3><p>{item.subtitle}</p></div><span className="category-arrow">↗</span>
					</a>
				))}
			</section>

			<section className="collection" id="collection">
				<div className="section-head">
					<div><div className="eyebrow">Made for your everyday</div><h2 className="section-title">Pieces to keep close.</h2></div>
					<div className="filters" aria-label="Filter products">
						{["All", "Women", "Men"].map((item) => <button key={item} className={`filter-button ${gender === item ? "active" : ""}`} onClick={() => setGender(item)}>{item}</button>)}
						<select aria-label="Filter by size" value={size} onChange={(event) => setSize(event.target.value)}><option>All sizes</option>{["S", "M", "L", "XL"].map((item) => <option key={item}>{item}</option>)}</select>
						<select aria-label="Sort by price" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
					</div>
				</div>
				{category !== "All" && <button className="filter-button active" onClick={() => setCategory("All")} style={{ marginBottom: 18 }}>Category: {category} ×</button>}
				<div className="product-grid">
					{visibleProducts.length ? visibleProducts.map((product) => (
						<article className="product-card" key={product.id}>
							<div className="product-image relative"><Image src={product.image} alt={product.name} fill sizes="(max-width: 760px) 50vw, 33vw" unoptimized className="object-cover" /><span className="tag">{product.tag}</span></div>
							<div className="product-info"><div><h3>{product.name}</h3><p>{product.gender} · {product.category}</p></div><div className="price">Rs. {product.price.toLocaleString()}{product.oldPrice && <span className="old-price">{product.oldPrice.toLocaleString()}</span>}</div></div>
						</article>
					)) : <div className="empty">No pieces match those filters. Try another size or category.</div>}
				</div>
			</section>

			<section className="sale">
				<div className="sale-image" role="img" aria-label="A look from the Pahilo collection" />
				<div className="sale-copy"><div className="eyebrow">A little more reason to love it</div><h2>Good finds.<br />Better prices.</h2><p>Give considered pieces a second look. Shop the Pahilo sale: limited favourites, made to be worn for a long time.</p><a className="button" href="#collection" onClick={() => { setGender("All"); setCategory("All"); }}>Shop sale pieces <span>→</span></a></div>
			</section>

			<section className="location" id="story">
				<div><div className="eyebrow">Come say namaste</div><h2>Find us in<br />the heart of Kathmandu.</h2><p>Drop by, take your time, and find the piece that feels like yours. Our little store is always better with you in it.</p><div className="address"><strong>Pahilo Studio</strong><br />Jhamsikhel, Lalitpur 44600, Nepal<br />Every day · 10:00 AM – 7:00 PM</div><a className="button" href="https://maps.google.com/?q=Jhamsikhel+Lalitpur+Nepal" target="_blank" rel="noreferrer">Get directions <span>↗</span></a></div>
				<a className="map-card" href="https://maps.google.com/?q=Jhamsikhel+Lalitpur+Nepal" target="_blank" rel="noreferrer"><div><div className="map-pin">⌖</div><strong>Pahilo Studio</strong><span>Jhamsikhel, Lalitpur · View map ↗</span></div></a>
			</section>
			<footer><div><a className="brand" href="#home">pahilo<span>.</span></a><p>Made with care, in Nepal.</p></div><div className="footer-links"><a href="#shop">Shop</a><a href="#story">Our story</a><a href="mailto:hello@pahilo.com">Get in touch</a><span>© 2025 Pahilo</span></div></footer>
		</main>
	);
}
