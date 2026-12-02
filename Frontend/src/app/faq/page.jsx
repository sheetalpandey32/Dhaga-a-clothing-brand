const faqs = [
	{
		question: "Where do you deliver?",
		answer:
			"We deliver across Nepal. Enter your address at checkout to see the available delivery options and estimated arrival time.",
	},
	{
		question: "How long does delivery take?",
		answer:
			"Delivery times vary by location. We’ll share an estimate at checkout and send tracking details once your order is on its way.",
	},
	{
		question: "Can I exchange an item?",
		answer:
			"Yes. Contact us within 7 days of receiving your order to request an exchange. Items must be unworn and in their original condition.",
	},
	{
		question: "How do I choose my size?",
		answer:
			"Check the size guide on the product page. If you’re between sizes, message us and we’ll be happy to help.",
	},
	{
		question: "What fabrics do you use?",
		answer:
			"Fabric details are listed on each product page. We celebrate thoughtful designs inspired by Nepali style and craftsmanship.",
	},
	{
		question: "Which payment methods can I use?",
		answer:
			"Available payment methods are shown at checkout and may vary depending on your location.",
	},
	{
		question: "Can I change my order?",
		answer:
			"Please contact us as soon as possible. We can help with changes before your order is prepared for dispatch.",
	},
];

export default function FAQPage() {
	return (
		<main className="min-h-screen bg-[#faf8f4] px-10 py-20 text-stone-900 sm:px-8 sm:py-24">
			<section className="mx-auto max-w-4xl">
				<p className="mb-3 text-center text-md font-medium uppercase tracking-[0.2em] text-amber-800">
					We’re here to help
				</p>
				<h1 className="mb-4 text-center text-3xl font-bold sm:text-5xl text-[#3c5436]">
					Frequently Asked Question
				</h1>
				<p className="mx-auto mb-12 max-w-xl text-center leading-7 text-md text-stone-600">
					Find answers to common questions about our clothing, orders, and delivery.
				</p>

				<div className="divide-y divide-stone-300 border-y border-stone-300">
					{faqs.map((faq) => (
						<details key={faq.question} className="group">
							<summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left text-2xl font-semibold marker:content-none">
								<span>{faq.question}</span>
								<span
									aria-hidden="true"
									className="shrink-0 text-xl font-normal text-amber-800 transition-transform group-open:rotate-45"
								>
									+
								</span>
							</summary>
							<p className="max-w-2xl pb-5 pr-8 leading-7 text-md text-stone-600">
								{faq.answer}
							</p>
						</details>
					))}
				</div>
			</section>
		</main>
	);
}
