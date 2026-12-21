"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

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

  async function handleDelete(category) {
    if (!window.confirm(`Delete the category "${category.name}"?`)) return;
    setStatus(null);
    try {
      const res = await fetch(`${API_URL}/category/${category.id}`, { method: "DELETE", credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (res.status === 400) throw new Error("This category still has products. Move or delete them first.");
      if (!res.ok) throw new Error(data.message || "Could not delete category.");
      setStatus({ ok: true, text: "Category deleted." });
      await loadCategories();
    } catch (error) {
      setStatus({ ok: false, text: error.message });
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#eef2ff_0,_#f8fafc_38%,_#f1f5f9_100%)] px-4 py-8 text-slate-900 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-8 bg-indigo-500" />
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">Administration</p>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Categories</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Create and manage the categories shown throughout your store.
            </p>
          </div>
          <div className="w-fit rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm backdrop-blur">
            {categories.length} {categories.length === 1 ? "category" : "categories"}
          </div>
        </header>

        {status && (
          <div
            role="status"
            className={`mb-6 flex items-center rounded-xl border px-4 py-3 text-sm font-medium shadow-sm ${
              status.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <span className={`mr-3 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${status.ok ? "bg-emerald-200" : "bg-red-200"}`}>
              {status.ok ? "✓" : "!"}
            </span>
            {status.text}
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(280px,0.78fr)_minmax(0,1.42fr)]">
          <form onSubmit={handleSubmit} className="group h-fit rounded-2xl border border-white bg-white p-5 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.25)] sm:p-6">
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xl font-light text-white shadow-lg shadow-indigo-200">+</div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">Add a category</h2>
                <p className="mt-1 text-sm text-slate-500">Choose a name for your new category.</p>
              </div>
            </div>

            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">Category name</label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Electronics"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
              <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Store URL</p>
                <p className="mt-1 truncate font-mono text-sm text-slate-600">/category/{slug || "your-category"}</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60"
            >
              {loading ? "Creating category..." : "Create category"}
            </button>
          </form>

          <section className="overflow-hidden rounded-2xl border border-white bg-white shadow-[0_16px_40px_-20px_rgba(15,23,42,0.25)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-slate-950">All categories</h2>
                <p className="mt-1 text-sm text-slate-500">Manage your existing categories</p>
              </div>
              <button
                type="button"
                onClick={loadCategories}
                disabled={categoriesLoading}
                className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="text-base leading-none">↻</span>
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>

            {categoriesLoading ? (
              <div className="flex items-center gap-3 px-6 py-10 text-sm text-slate-500">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                Loading categories...
              </div>
            ) : categoriesError ? (
              <p role="alert" className="m-5 rounded-xl border border-red-100 bg-red-50 px-4 py-5 text-sm text-red-700">{categoriesError}</p>
            ) : categories.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-400">•</div>
                <p className="mt-3 text-sm font-semibold text-slate-700">No categories yet</p>
                <p className="mt-1 text-sm text-slate-500">Add your first category using the form.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {categories.map((category, index) => {
                  const categoryId = category.id ?? category._id;
                  const isEditing = editingId != null && String(editingId) === String(categoryId);

                  return (
                    <li
                      key={categoryId ?? category.slug ?? index}
                      className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:px-6"
                    >
                      {isEditing ? (
                        <form onSubmit={(e) => handleEdit(e, categoryId)} className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-end">
                          <div className="min-w-0 flex-1">
                            <label htmlFor={`edit-${categoryId}`} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">Category name</label>
                            <input
                              id={`edit-${categoryId}`}
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              required
                              autoFocus
                              className="w-full rounded-lg border border-indigo-300 bg-white px-3 py-2.5 text-sm outline-none ring-indigo-100 focus:ring-4"
                            />
                            <p className="mt-1.5 truncate font-mono text-xs text-slate-400">/category/{editingSlug || "your-category"}</p>
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <button
                              type="submit"
                              disabled={editingLoading}
                              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
                            >
                              {editingLoading ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              disabled={editingLoading}
                              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-60"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600">
                              {(category.name || "C").charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-900">{category.name || "Unnamed category"}</p>
                              {category.slug && (
                                <p className="mt-1 truncate font-mono text-xs text-slate-400">/category/{category.slug}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                            {categoryId != null && (
                              <span className="hidden rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500 md:inline">ID {categoryId}</span>
                            )}
                            <button
                              type="button"
                              onClick={() => startEditing(category)}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(category)}
                              className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-bold text-red-600 shadow-sm hover:bg-red-50"
                            >
                              Delete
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