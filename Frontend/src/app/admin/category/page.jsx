"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const toSlug = (text) =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export default function CreateCategoryPage() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingLoading, setEditingLoading] = useState(false);
  const slug = toSlug(name);
  const editingSlug = toSlug(editingName);

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError("");
    try {
      const res = await fetch(`${API_URL}/category`, { credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not load categories.");
      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch (error) {
      setCategoriesError(error.message);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadInitialCategories() {
      try {
        const res = await fetch(`${API_URL}/category`, {
          credentials: "include",
          signal: controller.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Could not load categories.");
        setCategories(Array.isArray(data) ? data : data.categories || []);
      } catch (error) {
        if (error.name !== "AbortError") setCategoriesError(error.message);
      } finally {
        if (!controller.signal.aborted) setCategoriesLoading(false);
      }
    }

    loadInitialCategories();
    return () => controller.abort();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!slug) {
      setStatus({ ok: false, text: "Enter a name with letters or numbers." });
      return;
    }
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch(`${API_URL}/category`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: name.trim(), slug }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not create category.");

      const created = data.category || data;
      setStatus({ ok: true, text: `Category created${created.id != null ? ` with ID ${created.id}` : ""}.` });
      setName("");
      await loadCategories();
    } catch (error) {
      setStatus({ ok: false, text: error.message });
    } finally {
      setLoading(false);
    }
  }

  function startEditing(category) {
    setEditingId(category.id ?? category._id);
    setEditingName(category.name || "");
    setStatus(null);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingName("");
  }

  async function handleEdit(e, categoryId) {
    e.preventDefault();
    if (!editingSlug) {
      setStatus({ ok: false, text: "Enter a name with letters or numbers." });
      return;
    }

    setEditingLoading(true);
    setStatus(null);

    try {
      const options = {
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: editingName.trim(), slug: editingSlug }),
      };

      let res = await fetch(`${API_URL}/category/${categoryId}`, { ...options, method: "PUT" });
      if (res.status === 405) {
        res = await fetch(`${API_URL}/category/${categoryId}`, { ...options, method: "PATCH" });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not update category.");

      setStatus({ ok: true, text: "Category renamed successfully." });
      cancelEditing();
      await loadCategories();
    } catch (error) {
      setStatus({ ok: false, text: error.message });
    } finally {
      setEditingLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <p className="text-sm font-medium text-indigo-600">Administration</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Categories</h1>
          <p className="mt-2 text-sm text-slate-600">Create and manage the categories shown in your store.</p>
        </header>

        {status && (
          <p role="status" className={`mb-4 text-sm ${status.ok ? "text-green-700" : "text-red-700"}`}>
            {status.text}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <form onSubmit={handleSubmit} className="h-fit space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-semibold">Add a category</h2>
              <p className="mt-1 text-sm text-slate-500">Choose a name for your new category.</p>
            </div>

            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium">Name</label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Electronics"
                required
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
              <p className="mt-2 text-sm text-slate-500">
                URL: <span className="font-mono">/category/{slug || "your-category"}</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-indigo-600 px-4 py-2.5 font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating..." : "Create category"}
            </button>
          </form>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold">All categories</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {categories.length} {categories.length === 1 ? "category" : "categories"}
                </p>
              </div>
              <button
                type="button"
                onClick={loadCategories}
                disabled={categoriesLoading}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Refresh
              </button>
            </div>

            {categoriesLoading ? (
              <p className="px-6 py-8 text-sm text-slate-500">Loading categories...</p>
            ) : categoriesError ? (
              <p role="alert" className="px-6 py-8 text-sm text-red-700">{categoriesError}</p>
            ) : categories.length === 0 ? (
              <p className="px-6 py-8 text-sm text-slate-500">No categories yet. Add one to get started.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {categories.map((category, index) => {
                  const categoryId = category.id ?? category._id;
                  const isEditing = editingId != null && String(editingId) === String(categoryId);

                  return (
                    <li
                      key={categoryId ?? category.slug ?? index}
                      className="flex items-center justify-between gap-4 px-6 py-4"
                    >
                      {isEditing ? (
                        <form onSubmit={(e) => handleEdit(e, categoryId)} className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                          <div className="min-w-0 flex-1">
                            <label htmlFor={`edit-${categoryId}`} className="sr-only">Category name</label>
                            <input
                              id={`edit-${categoryId}`}
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              required
                              autoFocus
                              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                            />
                            <p className="mt-1 truncate text-xs text-slate-500">/category/{editingSlug || "your-category"}</p>
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <button
                              type="submit"
                              disabled={editingLoading}
                              className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                            >
                              {editingLoading ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              disabled={editingLoading}
                              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">{category.name || "Unnamed category"}</p>
                            {category.slug && (
                              <p className="mt-1 truncate text-sm text-slate-500">/category/{category.slug}</p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-3">
                            {categoryId != null && (
                              <span className="text-xs text-slate-400">ID: {categoryId}</span>
                            )}
                            <button
                              type="button"
                              onClick={() => startEditing(category)}
                              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Edit
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}