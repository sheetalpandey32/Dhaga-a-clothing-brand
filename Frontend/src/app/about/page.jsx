import React from "react";
import Image from "next/image";
import Link from "next/link";

export default function About() {
  return (
    <section className="bg-cream-100 px-6 py-16 md:px-12 md:py-28 lg:px-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        <div className="relative">
          <div className="relative h-105 w-full overflow-hidden rounded-2xl shadow-xl">
            <Image
              // Unsplash image; the Unsplash License permits free commercial use.
              src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
              alt="Nepali heritage and traditional culture"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              unoptimized
              className="object-cover"
            />
          </div>

       
          <Link
            href="/about"
            className="absolute -bottom-6 -right-4 block rounded-xl bg-[#C0562F] px-6 py-4 text-white shadow-lg transition hover:bg-[#9f3f33] md:-right-6"
          >
            <p className="text-2xl font-bold">Nepali</p>
            <p className="text-sm">Made with pride</p>
          </Link>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-[#C0562F]">
            Our Story
          </p>
          <h2 className="mb-6 text-4xl font-bold leading-tight text-[#1E1E1C] md:text-5xl">
            Rooted in Nepal, <br />crafted for the world
          </h2>
          <p className="mb-5 leading-7 text-gray-600">
            We celebrate Nepal’s rich textile heritage by blending timeless
            craftsmanship with modern design. Every garment reflects the skill,
            creativity, and stories of artisans from across the Himalayas.
          </p>
          <p className="mb-8 leading-7 text-gray-600">
            Using quality local materials and thoughtful details, we create
            clothing that honours tradition while feeling fresh, comfortable,
            and distinctly yours.
          </p>

          <div className="grid grid-cols-3 gap-4 border-t border-[#d8cbbd] pt-6">
            <div>
              <p className="text-2xl font-bold text-[#C0562F]">100%</p>
              <p className="text-sm text-gray-600">Nepali spirit</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#C0562F]">20+</p>
              <p className="text-sm text-gray-600">Local artisans</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#C0562F]">Made</p>
              <p className="text-sm text-gray-600">with care</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

