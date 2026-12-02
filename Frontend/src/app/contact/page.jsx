'use client';

import { useState } from 'react';
import emailjs from '@emailjs/browser';

const contactDetails = [
	{
		title: 'Visit Us',
		value: 'Kathmandu, Nepal',
		icon: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
	},
	{
		title: 'Email',
		value: 'helloclothza@gmail.com',
		href: 'mailto:helloclothza@gmail.com',
		icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
	},
	{
		title: 'Call us',
		value: '+977-9812345678',
		href: 'tel:+9779812345678',
		icon: <path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-5-2-2 3a14 14 0 0 1-7-7l3-2-2-5H7Z" />,
	},
	{
		title: 'Hours',
		value: 'Mon–Fri, 9:00 AM–6:00 PM',
		icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
	},
];

const inputClass =
	'box-border h-16 w-full min-w-0 rounded-2xl border border-stone-200 bg-[#f8f8f6] px-5 text-base font-normal text-black shadow-sm outline-none transition focus:border-black focus:ring-2 focus:ring-black/10';

const labelClass = 'grid gap-3 font-serif text-[15px] font-semibold tracking-wide text-stone-800';

function ContactBadge({ children }) {
	return (
		<span
			className="grid h-17 w-17 shrink-0 place-items-center rounded-2xl bg-[#C0562F] text-white"
			aria-hidden="true"
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinecap="round"
				strokeLinejoin="round"
				width="26"
				height="26"
			>
				{children}
			</svg>
		</span>
	);
}

export default function ContactPage() {
	const [status, setStatus] = useState('');
	const [isSending, setIsSending] = useState(false);

	async function handleSubmit(event) {
		event.preventDefault();
		setStatus('');

		const form = event.currentTarget;
		const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
		const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
		const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

		if (!serviceId || !templateId || !publicKey) {
			setStatus('Email is not configured yet. Please contact us by phone or email.');
			return;
		}

		
		form.elements.from_name.value = `${form.elements.first_name.value} ${form.elements.last_name.value}`.trim();

		setIsSending(true);
		try {
			await emailjs.sendForm(serviceId, templateId, form, { publicKey });
			setStatus('Thanks for reaching out! Your message has been sent.');
			form.reset();
		} catch (error) {
			setStatus('We could not send your message. Please try again or contact us directly.');
		} finally {
			setIsSending(false);
		}
	}

	return (
		<main className="min-h-screen bg-[#f4f4f4] px-6 py-12 font-serif text-black sm:py-20">
	<div className="mx-auto grid w-full max-w-6xl gap-14 lg:grid-cols-[1.3fr_1fr] lg:gap-x-24">

		<header className="col-span-full text-center">
			<p className="mb-3 text-md font-bold tracking-[2px] text-[#1E1E1C]">WE’RE HERE TO HELP</p>
			<h1 className="text-[clamp(36px,5vw,52px)] font-bold tracking-[-1.5px]">Get in touch</h1>
			<p className="mx-auto mt-3.5 max-w-140 text-base leading-[1.7] text-[#3D4A3A]">Questions about an order or just want to say hello? We’d love to hear from you.</p>
		</header>

		<section aria-label="Contact information">
			<div className="grid gap-10">
				{contactDetails.map((item) => (
					<div className="flex items-center gap-7" key={item.title}>
						<ContactBadge>{item.icon}</ContactBadge>
						<div>
							<h3 className="mb-1 text-[13px] font-medium uppercase tracking-[1.5px] text-stone-600">{item.title}</h3>
							{item.href ? (
								<a className="text-xl font-semibold text-black no-underline hover:underline" href={item.href}>{item.value}</a>
							) : (
								<p className="m-0 text-xl font-semibold text-black">{item.value}</p>
							)}
						</div>
					</div>
				))}
			</div>
		</section>
				<section aria-label="Message form">
					<form onSubmit={handleSubmit} className="grid gap-7">
						<input type="hidden" name="from_name" />
						<input type="hidden" name="subject" value="New message from contact page" />

						<label className={labelClass}>
							<span>First Name <span className="text-[#1E1E1C]">*</span></span>
							<input className={inputClass} name="first_name" type="text" autoComplete="given-name" required />
						</label>

						<label className={labelClass}>
							<span>Last Name</span>
							<input className={inputClass} name="last_name" type="text" autoComplete="family-name" />
						</label>

						<label className={labelClass}>
							<span>Email <span className="text-[#1E1E1C]">*</span></span>
							<input className={inputClass} name="from_email" type="email" autoComplete="email" required />
						</label>

						<label className={labelClass}>
							<span>Phone</span>
							<input className={inputClass} name="phone" type="tel" autoComplete="tel" />
						</label>

						<label className={labelClass}>
							<span>Note</span>
							<textarea
								className="box-border w-full resize-y rounded-2xl border border-stone-200 bg-[#f8f8f6] px-5 py-4 text-base font-normal leading-relaxed text-black shadow-sm outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
								name="message"
								rows="4"
							/>
						</label>

						<button
							className="mt-2 justify-self-start rounded-full bg-[#C0562F] px-11 py-5 font-serif text-base font-bold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
							type="submit"
							disabled={isSending}
						>
							{isSending ? 'Sending…' : 'Send Message ✦'}
						</button>

						{status && (
							<p role="status" aria-live="polite" className="-mt-1 mb-0 text-sm leading-relaxed text-stone-700">{status}</p>
						)}
					</form>
				</section>
			</div>
		</main>
	);
}