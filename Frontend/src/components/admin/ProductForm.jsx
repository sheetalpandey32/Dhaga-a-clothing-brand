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

  const inputClassName = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
        <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-5 sm:px-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-slate-500">Catalog</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            {product ? "Edit Product" : "Add New Product"}
          </h1>
        </div>

        <div className="space-y-8 px-6 py-7 sm:px-8">
          <section className="space-y-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Product details</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-700">Product Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter product name"
                  className={inputClassName}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">Product Slug</label>
                <input
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                  required
                  placeholder="product-slug"
                  className={inputClassName}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the product"
                className={`${inputClassName} resize-y`}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-700">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={inputClassName}
                >
                  <option value="women">Women</option>
                  <option value="men">Men</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">Category Name</label>
                <select
                  name="categoryName"
                  required
                  value={formData.categoryName}
                  onChange={handleChange}
                  className={inputClassName}
                >
                  <option value="" disabled>Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>{category.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="text-sm font-semibold text-slate-700">Price</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  placeholder="0.00"
                  className={inputClassName}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">Stock</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                  className={inputClassName}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClassName}
                >
                  <option value="instock">In Stock</option>
                  <option value="outofstock">Out of Stock</option>
                  <option value="ships_later">Ships Later</option>
                </select>
              </div>
            </div>
          </section>

          <section className="border-t border-slate-200 pt-7">
            <fieldset className="space-y-4">
              <legend className="mb-1 text-sm font-bold text-slate-800">Product images</legend>
              <p className="text-sm text-slate-500">Upload up to 6 images; the first image will be the cover.</p>

              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 6))}
                className="block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:border-slate-400"
              />

              <div className="flex flex-col gap-2 sm:flex-row">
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
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm shadow-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                />
                <button type="button" onClick={addUrl} className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                  Add URL
                </button>
              </div>

              {(previews.length > 0 || urls.length > 0) && (
                <div className="flex flex-wrap gap-3">
                  {previews.map((src) => (
                    <div key={src} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-1 shadow-sm">
                      <Image src={src} alt="Upload preview" width={96} height={96} unoptimized className="h-24 w-24 object-cover rounded-lg" />
                    </div>
                  ))}
                  {urls.map((url) => (
                    <div key={url} className="overflow-hidden rounded-xl border border-slate-200 bg-white p-1 text-center shadow-sm">
                      <Image src={getImageUrl(url)} alt="Product image" width={96} height={96} unoptimized className="h-24 w-24 object-cover rounded-lg" />
                      <button type="button" onClick={() => setUrls(urls.filter((u) => u !== url))} className="w-full py-1.5 text-xs font-semibold text-red-600 transition hover:text-red-700">
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </fieldset>
          </section>

          <section className="border-t border-slate-200 pt-7">
            <fieldset className="space-y-4">
              <legend className="mb-1 text-sm font-bold text-slate-800">Variants</legend>
              <p className="text-sm text-slate-500">Add one row for each color and size combination.</p>

              <div className="space-y-3">
                {variants.map((variant, index) => (
                  <div key={index} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                      {[
                        ["color", "Color", "text"],
                        ["size", "Size", "text"],
                        ["stock", "Stock", "number"],
                        ["price", "Price (optional)", "number"],
                      ].map(([key, label, type]) => (
                        <label key={key} className="text-xs font-semibold text-slate-600">
                          {label}
                          <input
                            type={type}
                            min={type === "number" ? "0" : undefined}
                            step={key === "price" ? "0.01" : undefined}
                            required={key === "color" || key === "size"}
                            value={variant[key]}
                            onChange={(e) => updateVariant(index, key, e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                          />
                        </label>
                      ))}
                      <button
                        type="button"
                        onClick={() => setVariants(variants.filter((_, i) => i !== index))}
                        className="self-end rounded-lg border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button type="button" onClick={addVariant} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">
                + Add variant
              </button>
              {variants.length > 0 && <p className="text-xs text-slate-500">Total stock will be added up from the variants.</p>}
            </fieldset>
          </section>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50/80 px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
          <button
            type="button"
            disabled={loading}
            onClick={() => router.push("/admin/product")}
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Saving..." : product ? "Save Changes" : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
