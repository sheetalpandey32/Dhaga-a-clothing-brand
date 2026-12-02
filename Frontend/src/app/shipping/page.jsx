const deliveryOptions = [
	{
		title: "Kathmandu Valley",
		time: "1–2 business days",
		price: "Free over NPR 5,000",
		detail: "NPR 100 delivery fee on smaller orders.",
	},
	{
		title: "Across Nepal",
		time: "2–5 business days",
		price: "Free over NPR 7,500",
		detail: "Remote-area delivery rates are confirmed at checkout.",
	},
	{
		title: "International",
		time: "7–14 business days",
		price: "Calculated at checkout",
		detail: "Customs duties or local taxes may apply on arrival.",
	},
];

const returnSteps = [
	["01", "Contact us", "Get in touch within 7 days of delivery with your order number and a photo if your item is damaged or incorrect."],
	["02", "We’ll confirm", "Our team will check your request and share the return or exchange options available for your order."],
	["03", "Send it back", "Keep your item unworn and unwashed, with original tags attached. We’ll help arrange the return courier."],
	["04", "All sorted", "Eligible refunds are processed within 5–7 business days after we receive and inspect your return."],
];

export default function ShippingPage() {
	return (
		<main className="min-h-screen bg-[#faf8f3] text-[#26382f]">
			<section className="relative overflow-hidden bg-[#3D4A3A] px-6 py-20 text-[#faf8f3] sm:px-10 sm:py-28">
				<div aria-hidden="true" className="absolute -right-20 -top-20 h-80 w-80 rounded-full border border-white/10 sm:right-16 sm:top-8" />
				<div aria-hidden="true" className="absolute -right-8 -top-8 h-56 w-56 rounded-full border border-white/10 sm:right-28 sm:top-20" />
				<div className="relative mx-auto max-w-6xl">
					<p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#E2D6C2]">Thoughtfully delivered</p>
					<h1 className="mt-5 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">Shipping &amp; returns</h1>
					<p className="mt-6 max-w-xl text-xl leading-7  text-white/80 sm:text-lg">
						From our hands to your home. Find out how we deliver your pieces and what to do if something isn’t quite right.
					</p>
					<a href="#delivery" className="mt-8 inline-flex items-center gap-3 border-b border-[#d9b986] pb-2 text-xl hover:text-[#d9b986]">
						Explore delivery options <span aria-hidden="true">↓</span>
					</a>
				</div>
			</section>

			<section id="delivery" className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
				<div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#f74d0f]">Getting it to you</p>
						<h2 className="mt-3 font-serif text-3xl sm:text-4xl">Delivery, made simple.</h2>
					</div>
					<p className="max-w-md text-sm leading-6 text-[#1E1E1C]">Each order is carefully checked and packed. Delivery times begin once your order has been dispatched.</p>
				</div>
				<div className="grid gap-4 md:grid-cols-3">
					{deliveryOptions.map((option, index) => (
						<article key={option.title} className="border border-[#e4e0d6] bg-white p-7 sm:p-8">
							<span className="text-xs font-semibold tracking-[0.18em] text-[#aa8155]">0{index + 1}</span>
							<h3 className="mt-6 font-serif text-2xl">{option.title}</h3>
							<p className="mt-5 text-md font-semibold text-[#1E1E1C]">{option.time}</p>
							<p className="mt-2 text-md">{option.price}</p>
							<p className="mt-3 border-t border-[#eeeae2] pt-4 text-sm leading-6 text-[#778078]">{option.detail}</p>
						</article>
					))}
				</div>
				<p className="mt-6 bg-[#eeeae0] px-6 py-5 text-sm leading-6 text-[#1E1E1C]">
					<strong className="font-semibold text-[#1E1E1C]">A little heads-up:</strong> festival seasons and unexpected delays can affect delivery times. We’ll share tracking details as soon as your order is on its way.
				</p>
			</section>

			<section className="bg-[#f0ede4] px-6 py-16 sm:px-10 sm:py-24">
				<div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9c7143]">A good fit matters</p>
						<h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">Returns &amp; exchanges</h2>
						<p className="mt-5 max-w-md text-sm leading-7 text-[#1E1E1C]">We want you to love what you wear. If something isn’t quite right, our team is here to help.</p>
						<div className="mt-8 border-l-2 border-[#b18a5d] pl-5">
							<p className="font-serif text-xl">Please contact us within 7 days.</p>
							<p className="mt-2 text-sm leading-6 text-[#1E1E1C]">Items must be unused, unwashed, and returned with their original tags attached.</p>
						</div>
					</div>
					<div className="grid gap-0 sm:grid-cols-2">
						<article className="border border-[#dedacf] bg-[#E2D6C2] p-7">
							<span aria-hidden="true" className="text-xl">↺</span>
							<h3 className="mt-4 font-serif text-xl">We can help with</h3>
							<ul className="mt-4 space-y-3 text-sm leading-6 text-[#1E1E1C]">
								<li>Size exchanges, subject to availability</li>
								<li>Items that arrive damaged or incorrect</li>
								<li>Refunds for eligible returned items</li>
							</ul>
						</article>
						<article className="border border-t-0 border-[#dedacf] bg-[#E2D6C2] p-7 sm:border-l-0 sm:border-t">
							<span aria-hidden="true" className="text-xl">♡</span>
							<h3 className="mt-4 font-serif text-xl">Please note</h3>
							<ul className="mt-4 space-y-3 text-sm leading-6 text-[#1E1E1C]">
								<li>Custom-made or altered pieces are final sale</li>
								<li>Sale items and gift cards aren’t returnable</li>
								<li>Worn or washed items can’t be accepted</li>
							</ul>
						</article>
					</div>
				</div>
			</section>

			<section className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
				<div className="mb-10">
					<p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#ed6409]">The return journey</p>
					<h2 className="mt-3 font-serif text-3xl sm:text-4xl">Simple steps, thoughtful service.</h2>
				</div>
				<div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
					{returnSteps.map(([number, title, description]) => (
						<article key={number} className="border-t border-[#d9d4c8] pt-5">
							<span className="font-serif text-2xl text-[#ed6409]">{number}</span>
							<h3 className="mt-4 font-serif text-xl">{title}</h3>
							<p className="mt-3 text-sm leading-6 text-[#1E1E1C]">{description}</p>
						</article>
					))}
				</div>
			</section>

			<section className="bg-[#3D4A3A] px-6 py-14 text-center text-[#faf8f3] sm:px-10 sm:py-16">
				<p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#ed6409]">We’re happy to help</p>
				<h2 className="mt-3 font-serif text-3xl">Need a hand with your order?</h2>
				<p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-white/70">Email us with your order number and our team will be in touch as soon as possible.</p>
				<a href="mailto:helloclothza@gmail.com" className="mt-7 inline-flex border border-[#ed6409] px-6 py-3 text-sm font-medium transition hover:bg-[#d9b986] hover:text-[#21382f]">Email our team</a>
				
			</section>
		</main>
	);
}
