"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import api, { getImageUrl, getErrorMessage } from "@/src/services/api";
import { addToCart } from "@/src/hooks/useCart.js";

const STATUS = { instock: "In stock", outofstock: "Out of stock", ships_later: "Ships later" };
const message = "mx-auto max-w-6xl p-10 text-center";

export default function ProductPage() {
  return (
    <Suspense fallback={<p className={message}>Loading product...</p>}>
      <ProductLoader />
    </Suspense>
  );
}

function ProductLoader() {
  const { id } = useParams();
  // key resets the selections when moving between products
  return <ProductDetail key={id} id={id} />;
}

function ProductDetail({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [image, setImage] = useState(null);
  const [color, setColor] = useState(null);
  const [size, setSize] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api
      .get(`/product/${id}`)
      .then((res) => setProduct(res.data.product))
      .catch((err) => setError(getErrorMessage(err, "Could not load this product.")));
  }, [id]);

  if (error)
    return (
      <p className={message}>
        {error} <Link href="/product" className="underline">Back to the collection</Link>
      </p>
    );
  if (!product) return <p className={message}>Loading product...</p>;

  const { variants = [], images = [] } = product;
  // products added before this change only have imageUrl
  const gallery = (images.length ? images.map((i) => i.imageUrl) : [product.imageUrl]).filter(getImageUrl);
  const mainImage = image ?? gallery[0];

  const colors = [...new Set(variants.map((v) => v.color))];
  const activeColor = color ?? colors[0];
  const sizes = variants.filter((v) => v.color === activeColor);
  const selected = sizes.find((v) => v.size === size);
  const price = selected?.price ?? product.price;
  const stock = selected ? selected.stock : product.stock;
  const soldOut = product.status === "outofstock" || (product.status === "instock" && stock === 0);

  const needsSize = variants.length > 0 && !selected;
  const canBuy = !soldOut && !needsSize;

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      variantId: selected?.id ?? null,
      name: product.name,
      imageUrl: gallery[0] ?? null,
      price: Number(price),
      color: selected?.color ?? null,
      size: selected?.size ?? null,
      // only in-stock items are limited by stock
      max: product.status === "instock" ? stock : 10,
    });
    setAdded(true);
  };

  const option = (active) =>
    `rounded-lg border px-4 py-2 disabled:opacity-40 disabled:line-through ${
      active ? "border-brand-800 bg-brand-800 text-cream-50" : "border-cream-400"
    }`;

  return (
    <main className="mx-auto grid max-w-6xl gap-10 p-6 md:grid-cols-2">
      <div>
        <div className="relative aspect-3/4 overflow-hidden rounded-lg bg-cream-200">
          {mainImage && (
            <Image src={getImageUrl(mainImage)} alt={product.name} fill unoptimized className="object-cover" />
          )}
        </div>
        {gallery.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {gallery.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setImage(src)}
                aria-label={`Show image ${i + 1}`}
                className={`rounded border-2 ${src === mainImage ? "border-brand-800" : "border-transparent"}`}
              >
                <Image src={getImageUrl(src)} alt="" width={72} height={72} unoptimized className="h-18 w-18 rounded object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-4xl">{product.name}</h1>
          <p className="mt-1 capitalize text-ink-500">{product.gender}, {product.categoryName}</p>
          <p className="mt-3 text-2xl">Rs. {Number(price).toLocaleString()}</p>
        </div>

        {colors.length > 0 && (
          <div>
            <h2 className="mb-2 font-semibold">Color: {activeColor}</h2>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={c === activeColor}
                  onClick={() => {
                    setColor(c);
                    setSize(null);
                  }}
                  className={option(c === activeColor)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {sizes.length > 0 && (
          <div>
            <h2 className="mb-2 font-semibold">Size</h2>
            <div className="flex flex-wrap gap-2">
              {sizes.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={v.size === size}
                  disabled={product.status !== "ships_later" && v.stock === 0}
                  onClick={() => {
                    setSize(v.size);
                    setAdded(false);
                  }}
                  className={option(v.size === size)}
                >
                  {v.size}
                </button>
              ))}
            </div>
          </div>
        )}

        <p>
          {soldOut ? "Out of stock" : STATUS[product.status]}
          {selected && !soldOut && product.status === "instock" && ` (${selected.stock} left)`}
        </p>

        <div>
          <button
            type="button"
            disabled={!canBuy}
            onClick={handleAddToCart}
            className="btn-primary disabled:opacity-50"
          >
            {soldOut ? "Out of stock" : needsSize ? "Choose a size" : "Add to cart"}
          </button>
          {added && (
            <p className="mt-2 text-sm">
              Added to your cart. <Link href="/cart" className="underline">View cart</Link>
            </p>
          )}
        </div>

        {product.description && (
          <div>
            <h2 className="mb-2 font-semibold">Description</h2>
            <p className="whitespace-pre-line leading-relaxed text-ink-700">{product.description}</p>
          </div>
        )}
      </div>
    </main>
  );
}
