"use client";

import { useEffect, useMemo, useState } from "react";

import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getImageUrl } from "../../services/api";

// Pass `product` to edit it; leave it out to add a new one.
export default function ProductForm({ product }) {
  const [formData, setFormData] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    gender:product?.gender ?? "unisex",
    price: product?.price ?? "",
    stock: product?.stock ?? 0,
    categoryName: product?.categoryName ?? "",
    status: product?.status ?? "ships_later",
  });

  const [files, setFiles] = useState([]);
  const [urls, setUrls] = useState(() => {
    if (!product) return [];
    const saved = product.images?.length ? product.images.map((i) => i.imageUrl) : [product.imageUrl];
    return saved.filter(getImageUrl);
  });
  const [urlInput, setUrlInput] = useState("");
  const [variants, setVariants] = useState(() =>
    (product?.variants ?? []).map((v) => ({ color: v.color, size: v.size, stock: v.stock, price: v.price ?? "" }))
  );
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/category`)
      .then((res) => setCategories(res.data))
      .catch((error) => console.error("Error fetching categories:", error));
  }, []);

  const router = useRouter();

  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const isImage = (src) =>
    new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });

  // returns the updated list, or null if the pasted link is not usable
  const addUrl = async () => {
    const url = urlInput.trim();
    if (!url) return urls;
    if (!/^https?:\/\//i.test(url) || !(await isImage(url))) {
      alert("That link does not open as an image. Right-click the picture and choose \"Copy image address\".");
      return null;
    }
    const next = urls.includes(url) ? urls : [...urls, url];
    setUrls(next);
    setUrlInput("");
    return next;
  };

  const addVariant = () =>
    setVariants([...variants, { color: variants.at(-1)?.color ?? "", size: "", stock: 0, price: "" }]);

  const updateVariant = (index, key, value) =>
    setVariants(variants.map((v, i) => (i === index ? { ...v, [key]: value } : v)));

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    try {
      setLoading(true);
      const imageUrls = await addUrl();
      if (!imageUrls) return;

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      files.forEach((file) => data.append("images", file));
      data.append("imageUrls", JSON.stringify(imageUrls));
      data.append("variants", JSON.stringify(variants));

      const response = await axios[product ? "put" : "post"](
        `${process.env.NEXT_PUBLIC_API_URL}/product${product ? `/${product.id}` : ""}`,
        data,
        {
          withCredentials: true,
          
        }
      );

      alert(response.data.message);
      if (product) return router.push("/admin/product");

      setFormData({
        name: "",
        slug: "",
        description: "",
        gender:"unisex",
        price: "",
        stock: 0,
        categoryName: "",
        status: "ships_later",
      });

      setFiles([]);
      setUrls([]);
      setUrlInput("");
      setVariants([]);
      form.reset();

    } catch (error) {
      console.log("Server said:", error.response?.data);
      alert(
        error.response?.data?.message ||
        "Failed to save product"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-6">
        {product ? "Edit Product" : "Add New Product"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="block mb-2">
            Product Name
          </label>

          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block mb-2">
            Product Slug
          </label>

          <input
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block mb-2">
            Description
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />
        </div>
         
         <div>
          <label className="block mb-2">
           Gender
          </label>

          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="women">Women</option>
            <option value="men">Men</option>
            <option value="unisex">Unisex</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">

          <div>
            <label className="block mb-2">
              Price
            </label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2">
              Stock
            </label>

            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              min="0"
              className="w-full border rounded-lg p-3"
            />
          </div>

        </div>

        <div>
          <label className="block mb-2">
            Category Name
          </label>

          <select
            name="categoryName"
            required
            value={formData.categoryName}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="" disabled>Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-3">
          <legend className="mb-2">Product images (up to 6 uploads; the first is the cover)</legend>

          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 6))}
            className="w-full border rounded-lg p-3"
          />

          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addUrl();
                }
              }}
              placeholder="Or paste an image URL"
              aria-label="Image URL"
              className="flex-1 min-w-0 border rounded-lg p-3"
            />
            <button type="button" onClick={addUrl} className="border rounded-lg px-4">
              Add URL
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            {previews.map((src) => (
              <Image key={src} src={src} alt="Upload preview" width={80} height={80} unoptimized className="w-20 h-20 object-cover rounded" />
            ))}
            {urls.map((url) => (
              <div key={url} className="text-center">
                <Image src={getImageUrl(url)} alt="Product image" width={80} height={80} unoptimized className="w-20 h-20 object-cover rounded" />
                <button type="button" onClick={() => setUrls(urls.filter((u) => u !== url))} className="text-sm text-red-600">
                  Remove
                </button>
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="mb-2">Variants (one row for each color and size)</legend>

          {variants.map((variant, index) => (
            <div key={index} className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                ["color", "Color", "text"],
                ["size", "Size", "text"],
                ["stock", "Stock", "number"],
                ["price", "Price (optional)", "number"],
              ].map(([key, label, type]) => (
                <label key={key} className="text-sm">
                  {label}
                  <input
                    type={type}
                    min={type === "number" ? "0" : undefined}
                    step={key === "price" ? "0.01" : undefined}
                    required={key === "color" || key === "size"}
                    value={variant[key]}
                    onChange={(e) => updateVariant(index, key, e.target.value)}
                    className="w-full border rounded-lg p-2"
                  />
                </label>
              ))}
              <button
                type="button"
                onClick={() => setVariants(variants.filter((_, i) => i !== index))}
                className="self-end p-2 text-red-600"
              >
                Remove
              </button>
            </div>
          ))}

          <button type="button" onClick={addVariant} className="border rounded-lg px-4 py-2">
            Add variant
          </button>
          {variants.length > 0 && <p className="text-sm">Total stock will be added up from the variants.</p>}
        </fieldset>

        <div>
          <label className="block mb-2">
            Status
          </label>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="instock">In Stock</option>
            <option value="outofstock">Out of Stock</option>
            <option value="ships_later">Ships Later</option>
          </select>
        </div>
         <div className="flex gap-6">
        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50 "
        >
          {loading ? "Saving..." : product ? "Save Changes" : "Add Product"}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => router.push("/admin/product")}
          className="bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          Cancel
        </button>
         </div>
      </form>
    </div>
  );
}
