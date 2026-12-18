"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { getImageUrl } from "../../../services/api";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/product/admin/all`,
          { withCredentials: true }
        );

        if (!cancelled) {
          setProducts(response.data.products);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching products:", error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/product/${id}`,
        { withCredentials: true }
      );

      setProducts((prev) =>
        prev.filter((product) => product.id !== id)
      );
    } catch (error) {
      alert("Unable to delete product");
    }
  };

  if (loading) {
    return (
      <div className="min-h-100 p-6">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="mb-8 h-10 w-48 rounded-lg bg-gray-200" />
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            {[...Array(5)].map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-6 border-b border-gray-100 px-6 py-5 last:border-0"
              >
                <div className="h-14 w-14 rounded-xl bg-gray-200" />
                <div className="h-4 flex-1 rounded bg-gray-200" />
                <div className="h-4 w-24 rounded bg-gray-200" />
                <div className="h-4 w-16 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-medium text-gray-500">Catalog</p>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Products
            </h1>
          </div>

          <Link
            href="/admin/product/add"
            className="inline-flex items-center justify-center rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-black hover:shadow-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
          >
            <span className="mr-2 text-lg leading-none">+</span>
            Add Product
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/80">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Image
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Price
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Stock
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {products.map((product) => {
                  const imageUrl = getImageUrl(product.imageUrl);

                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-4">
                        {imageUrl ? (
                          <div className="h-14 w-14 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
                            <Image
                              src={imageUrl}
                              alt={product.name}
                              width={56}
                              height={56}
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-gray-200 bg-gray-100 text-xs text-gray-400">
                            No image
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">
                          {product.name}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-700">
                        Rs. {product.price}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            product.stock > 0
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {product.stock} in stock
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/product/edit/${product.id}`}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-100"
                          >
                            Edit
                          </Link>

                          <button
                            onClick={() => handleDelete(product.id)}
                            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {products.length === 0 && (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-400">
                0
              </div>
              <p className="font-semibold text-gray-900">No products available</p>
              <p className="mt-1 text-sm text-gray-500">
                Add your first product to get started.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
