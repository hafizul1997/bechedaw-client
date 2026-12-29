"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/api-fetch";
import { uploadCloudinaryImage } from "@/lib/api/cloudinary-upload";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Category = {
  _id: string;
  name: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export default function CreateListingPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [selectedProductFiles, setSelectedProductFiles] = useState<File[]>([]);
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("new");
  const [location, setLocation] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCategories() {
      if (!API_URL) {
        setCategoryError("API URL is not configured.");
        setCategoriesLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/categories`, {
          cache: "no-store",
        });

        const result: ApiResponse<Category[]> = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load categories.");
        }

        const activeCategories = result.data || [];
        setCategories(activeCategories);

        if (activeCategories.length > 0) {
          setCategoryId(activeCategories[0]._id);
        } else {
          setCategoryError("No active categories are available.");
        }
      } catch (err) {
        setCategoryError(
          err instanceof Error ? err.message : "Failed to load categories.",
        );
      } finally {
        setCategoriesLoading(false);
      }
    }

    void loadCategories();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedImageUrl = imageUrl.trim();

    if (trimmedImageUrl) {
      try {
        new URL(trimmedImageUrl);
      } catch {
        setError("Please enter a valid image URL.");
        return;
      }
    }

    if (selectedProductFiles.length + (trimmedImageUrl ? 1 : 0) < 1) {
      setError("Please add at least one product image.");
      return;
    }

    if (selectedProductFiles.length + (trimmedImageUrl ? 1 : 0) > 10) {
      setError("Maximum 10 product images are allowed.");
      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid price greater than zero.");
      return;
    }

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    setSubmitting(true);

    try {
      const uploadedImages: string[] = [];

      for (const file of selectedProductFiles) {
        const uploadedUrl = await uploadCloudinaryImage(file, "product");
        uploadedImages.push(uploadedUrl);
      }

      const finalImages = [
        ...(trimmedImageUrl ? [trimmedImageUrl] : []),
        ...uploadedImages,
      ];

      await apiFetch<ApiResponse<unknown>>("/api/listings", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          images: finalImages,
          price: numericPrice,
          categoryId,
          condition,
          location: location.trim(),
        }),
      });

      router.push("/seller/listings");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create listing.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link
            href="/seller/dashboard"
            className="text-xl font-bold text-slate-900"
          >
            Bechedaw<span className="text-emerald-600">.</span>
          </Link>

          <Link
            href="/seller/listings"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back to My Listings
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold text-emerald-600">
            SELLER PANEL
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Create New Listing
          </h1>
          <p className="mt-2 text-slate-600">
            Add your product details to submit it for admin approval.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Product title
            </label>
            <input
              id="title"
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Samsung Galaxy Smartphone"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Description
            </label>
            <textarea
              id="description"
              required
              minLength={20}
              maxLength={3000}
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe your product, its features and condition..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <p className="mt-1 text-xs text-slate-500">
              Minimum 20 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="imageUrl"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Product image URL
            </label>
            <input
              id="imageUrl"
              type="url"
              required
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://example.com/product-image.jpg"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <p className="mt-1 text-xs text-slate-500">
              Enter a publicly accessible image URL. File upload is not
              available yet.
            </p>
          </div>

          <div>
            <label
              htmlFor="product-files"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Upload Product Photos
            </label>
            <input
              id="product-files"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                setSelectedProductFiles((current) => [
                  ...current,
                  ...files,
                ].slice(0, 10));
                event.target.value = "";
              }}
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />
            <p className="mt-2 text-xs text-slate-500">
              JPG, PNG or WebP. Maximum 5 MB per image and 10 images total.
            </p>
            {selectedProductFiles.map((file, index) => (
              <div key={`${file.name}-${index}`} className="mt-2 flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-2 text-sm">
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => setSelectedProductFiles((current) =>
                    current.filter((_, fileIndex) => fileIndex !== index)
                  )}
                  className="shrink-0 text-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="price"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Price (AED)
              </label>
              <input
                id="price"
                type="number"
                required
                min="0.01"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="850"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Category
              </label>
              <select
                id="category"
                required
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                disabled={categoriesLoading || categories.length === 0}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 disabled:bg-slate-100"
              >
                {categoriesLoading ? (
                  <option value="">Loading categories...</option>
                ) : categories.length === 0 ? (
                  <option value="">No categories available</option>
                ) : (
                  categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))
                )}
              </select>
              {categoryError && (
                <p className="mt-2 text-xs text-red-600">{categoryError}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="product-files"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Upload Product Photos
            </label>
            <input
              id="product-files"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                setSelectedProductFiles((current) => [
                  ...current,
                  ...files,
                ].slice(0, 10));
                event.target.value = "";
              }}
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />
            <p className="mt-2 text-xs text-slate-500">
              JPG, PNG or WebP. Maximum 5 MB per image and 10 images total.
            </p>
            {selectedProductFiles.map((file, index) => (
              <div key={`${file.name}-${index}`} className="mt-2 flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-2 text-sm">
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => setSelectedProductFiles((current) =>
                    current.filter((_, fileIndex) => fileIndex !== index)
                  )}
                  className="shrink-0 text-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="condition"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Product condition
              </label>
              <select
                id="condition"
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Location
              </label>
              <input
                id="location"
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Dubai, UAE"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <button
              type="submit"
              disabled={
                submitting ||
                categoriesLoading ||
                categories.length === 0
              }
              className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Listing"}
            </button>

            <Link
              href="/seller/listings"
              className="rounded-lg border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
          </div>

          <p className="text-xs text-slate-500">
            Your listing will remain pending until an administrator approves
            it.
          </p>
        </form>
      </div>
    </main>
  );
}
