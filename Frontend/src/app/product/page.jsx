"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import api, { getImageUrl } from "../../services/api";
import { isSoldOut } from "../../services/stock";

export default function Products() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/product");

        setProducts(response.data.products);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-6">

      <h1 className="text-3xl font-bold mb-8">
        Our Collection
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

        {products.map((product) => (
          <Link key={product.id} href={`/product/${product.id}`} className="block">

            {getImageUrl(product.imageUrl) && (
              <Image
                src={getImageUrl(product.imageUrl)}
                alt={product.name}
                width={400}
                height={400}
                unoptimized
                className="w-full h-72 object-cover rounded-lg"
              />
            )}

            <h2 className="font-semibold mt-3">
              {product.name}
            </h2>

            <p className="text-gray-600">
              Rs. {product.price}
            </p>

            {isSoldOut(product) && (
              <p className="text-sm font-semibold text-red-600">Out of stock</p>
            )}

          </Link>
        ))}

      </div>
    </div>
  );
}