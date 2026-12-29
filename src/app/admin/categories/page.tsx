"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";

type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt?: string;
};

type CategoryResponse = {
  success: boolean;
  data: Category[];
};

const emptyForm = {
  name: "",
  description: "",
  image: "",
  isActive: true,
};

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiFetch<CategoryResponse>(
        "/api/categories/admin/all"
      );

      setCategories(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    async function verifyAdmin() {
      try {
        await apiFetch("/api/admin/me");
        await loadCategories();
      } catch {
        router.replace("/dashboard");
      }
    }

    void verifyAdmin();
  }, [session, isPending, router, loadCategories]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
  }

  function startEdit(category: Category) {
    setEditingId(category._id);
    setForm({
      name: category.name,
      description: category.description || "",
      image: category.image || "",
      isActive: category.isActive,
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        ...(editingId ? { isActive: form.isActive } : {}),
      };

      if (editingId) {
        await apiFetch(`/api/categories/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccess("Category updated successfully.");
      } else {
        await apiFetch("/api/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Category created successfully.");
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(category: Category) {
    setActionId(category._id);
    setError("");
    setSuccess("");

    try {
      await apiFetch(`/api/categories/${category._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !category.isActive }),
      });

      setSuccess(
        `Category ${category.isActive ? "deactivated" : "activated"} successfully.`
      );
      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update category."
      );
    } finally {
      setActionId("");
    }
  }

  async function deleteCategory(category: Category) {
    const confirmed = window.confirm(
      `Delete "${category.name}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setActionId(category._id);
    setError("");
    setSuccess("");

    try {
      await apiFetch(`/api/categories/${category._id}`, {
        method: "DELETE",
      });

      setSuccess("Category deleted successfully.");

      if (editingId === category._id) {
        resetForm();
      }

      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete category."
      );
    } finally {
      setActionId("");
    }
  }

  if (isPending || loading && !session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading admin categories...</p>
      </main>
    );
  }

  if (!session?.user) return null;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="text-2xl font-bold text-slate-900">
            Bechedaw<span className="text-emerald-600">.</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Admin Dashboard
            </Link>
            <Link
              href="/"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              View Store
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold tracking-widest text-emerald-600">
            ADMINISTRATION
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Category Management
          </h1>
          <p className="mt-2 text-slate-600">
            Create, update, activate, deactivate and manage marketplace categories.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            {success}
          </div>
        )}

        <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {editingId ? "Edit Category" : "Create New Category"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter the category information below.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel Editing
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="category-name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Category Name
              </label>
              <input
                id="category-name"
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="e.g. Electronics"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label
                htmlFor="category-image"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Image URL
              </label>
              <input
                id="category-image"
                type="url"
                required
                value={form.image}
                onChange={(event) =>
                  setForm({ ...form, image: event.target.value })
                }
                placeholder="https://example.com/image.jpg"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="category-description"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Description
              </label>
              <textarea
                id="category-description"
                required
                minLength={10}
                maxLength={500}
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Describe this product category..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {editingId && (
              <label className="flex items-center gap-3 text-sm font-medium text-slate-700 md:col-span-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm({ ...form, isActive: event.target.checked })
                  }
                  className="h-4 w-4 accent-emerald-600"
                />
                Category is active and visible in the public store
              </label>
            )}

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Category"
                    : "Create Category"}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                All Categories
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {categories.length} categories found
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadCategories()}
              disabled={loading}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading categories...
            </p>
          ) : categories.length === 0 ? (
            <div className="rounded-xl bg-slate-50 px-5 py-12 text-center">
              <p className="font-semibold text-slate-700">
                No categories found.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Create your first category using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <article
                  key={category._id}
                  className="overflow-hidden rounded-xl border border-slate-200"
                >
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-40 w-full bg-slate-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-slate-100 text-4xl font-bold text-slate-400">
                      {category.name.charAt(0)}
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-slate-900">
                        {category.name}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                          category.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <p className="mt-2 min-h-10 text-sm text-slate-500">
                      {category.description || "No description provided."}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(category)}
                        className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={actionId === category._id}
                        onClick={() => void toggleStatus(category)}
                        className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                      >
                        {actionId === category._id
                          ? "Please wait..."
                          : category.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>

                      <button
                        type="button"
                        disabled={actionId === category._id}
                        onClick={() => void deleteCategory(category)}
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
