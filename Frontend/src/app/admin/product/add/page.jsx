
"use client";

import { useEffect, useMemo, useState } from "react";

import axios from "axios";
import Image from "next/image";

export default function AddProduct() {
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    gender:"unisex",
    price: "",
    stock: 0,
    categoryName: "",
    status: "ships_later",
  });

  const [files, setFiles] = useState([]);
  const [urls, setUrls] = useState([]);
  const [urlInput, setUrlInput] = useState("");
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/category`)
      .then((res) => setCategories(res.data))
      .catch((error) => console.error("Error fetching categories:", error));
  }, []);

  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const addUrl = () => {
    const url = urlInput.trim();
    if (!/^https?:\/\//i.test(url)) return alert("Paste a link that starts with http:// or https://");
    if (!urls.includes(url)) setUrls([...urls, url]);
    setUrlInput("");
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

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      files.forEach((file) => data.append("images", file));
      data.append("imageUrls", JSON.stringify(urls));
      data.append("variants", JSON.stringify(variants));

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/product`,
        data,
        {
          withCredentials: true,
          
        }
      );

      alert(response.data.message);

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
        "Failed to add product"
      );

    } finally {
      setLoading(false);
    }
  };

  const fieldClass = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6">
          <p className="mb-1 text-sm font-medium text-slate-500">Catalog management</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Add New Product</h1>
          <p className="mt-2 text-sm text-slate-500">Create a product, add images, and configure inventory.</p>
        </header>

        <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="space-y-8 p-5 sm:p-8">
            <section className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Basic information</h2>
                <p className="mt-1 text-sm text-slate-500">The main details used across the store.</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-slate-700">Product Name</label>
                  <input name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Classic Cotton Tee" className={fieldClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Product Slug</label>
                  <input name="slug" value={formData.slug} onChange={handleChange} required placeholder="classic-cotton-tee" className={fieldClass} />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows={5} placeholder="Describe the product, materials, fit, and key features..." className={`${fieldClass} resize-y`} />
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label className="text-sm font-medium text-slate-700">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className={fieldClass}>
                    <option value="women">Women</option>
                    <option value="men">Men</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Price</label>
                  <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.01" required placeholder="0.00" className={fieldClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Stock</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleChange} min="0" className={fieldClass} />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Category Name</label>
                <select name="categoryName" required value={formData.categoryName} onChange={handleChange} className={fieldClass}>
                  <option value="" disabled>Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>{category.name}</option>
                  ))}
                </select>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            <fieldset className="space-y-4">
              <legend className="text-base font-semibold text-slate-900">Product images</legend>
              <p className="text-sm text-slate-500">Upload up to 6 files; the first image will be used as the cover.</p>

              <label className="block rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 transition hover:border-slate-400">
                <span className="mb-2 block text-sm font-medium text-slate-700">Upload images</span>
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 6))} className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-700" />
              </label>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input type="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }} placeholder="Or paste an image URL" aria-label="Image URL" className={`${fieldClass} mt-0 flex-1`} />
                <button type="button" onClick={addUrl} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Add URL</button>
              </div>

              {(previews.length > 0 || urls.length > 0) && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {previews.map((src) => (
                    <Image key={src} src={src} width={96} height={96} alt="Upload preview" className="h-24 w-24 rounded-xl border border-slate-200 object-cover" />
                  ))}
                  {urls.map((url) => (
                    <div key={url} className="relative">
                      <Image src={url} width={96} height={96} alt="Linked preview" className="h-24 w-24 rounded-xl border border-slate-200 object-cover" />
                      <button type="button" onClick={() => setUrls(urls.filter((u) => u !== url))} className="absolute -right-2 -top-2 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-red-600 shadow-sm">Remove</button>
                    </div>
                  ))}
                </div>
              )}
            </fieldset>

            <div className="border-t border-slate-100" />

            <fieldset className="space-y-4">
              <legend className="text-base font-semibold text-slate-900">Variants</legend>
              <p className="text-sm text-slate-500">Add one row for each color and size combination.</p>

              <div className="space-y-3">
                {variants.map((variant, index) => (
                  <div key={index} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-5">
                    {[
                      ["color", "Color", "text"],
                      ["size", "Size", "text"],
                      ["stock", "Stock", "number"],
                      ["price", "Price (optional)", "number"],
                    ].map(([key, label, type]) => (
                      <label key={key} className="text-sm font-medium text-slate-700">
                        {label}
                        <input type={type} min={type === "number" ? "0" : undefined} step={key === "price" ? "0.01" : undefined} required={key === "color" || key === "size"} value={variant[key]} onChange={(e) => updateVariant(index, key, e.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100" />
                      </label>
                    ))}
                    <button type="button" onClick={() => setVariants(variants.filter((_, i) => i !== index))} className="self-end rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50">Remove</button>
                  </div>
                ))}
              </div>

              <button type="button" onClick={addVariant} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">+ Add variant</button>
              {variants.length > 0 && <p className="text-sm text-slate-500">Variant stock values will be added to the total product stock.</p>}
            </fieldset>

            <div className="border-t border-slate-100" />

            <div>
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select name="status" value={formData.status} onChange={handleChange} className={fieldClass}>
                <option value="instock">In Stock</option>
                <option value="outofstock">Out of Stock</option>
                <option value="ships_later">Ships Later</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-8">
            <button type="submit" disabled={loading} className="min-w-36 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? "Saving..." : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
