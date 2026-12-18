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
          console.log(response.data.products[0]);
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

  if (loading) return <p>Loading products...</p>;

  return (
    <div className="p-6">

      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">
          Products
        </h1>

        <Link
          href="/admin/product/add"
          className="bg-black text-white px-5 py-3 rounded-lg"
        >
          Add Product
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">

          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 text-left">Image</th>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Price</th>
              <th className="p-3 text-left">Stock</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b">

                <td className="p-3">
                  {getImageUrl(product.imageUrl) && (
                         <Image
                         src={getImageUrl(product.imageUrl)}
                         alt={product.name}
                         width={56}
                         height={56}
                         unoptimized
                         className="w-14 h-14 object-cover rounded"
                        />
                     )}
                </td>

                <td className="p-3">
                  {product.name}
                </td>

                <td className="p-3">
                  Rs. {product.price}
                </td>

                <td className="p-3">
                  {product.stock}
                </td>

                <td className="p-3 space-x-3">
                  <Link
                    href={`/admin/product/edit/${product.slug}`}
                    className="text-blue-600"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(product.id)}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                </td>

              </tr>
            ))}
          </tbody>

        </table>

        {products.length === 0 && (
          <p className="text-center py-8">
            No products available.
          </p>
        )}
      </div>
    </div>
  );
}
