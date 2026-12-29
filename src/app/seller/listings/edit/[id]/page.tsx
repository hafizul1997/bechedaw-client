"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/api-fetch";
import { uploadCloudinaryImage } from "@/lib/api/cloudinary-upload";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Category = {
  _id: string;
  name: string;
};

type Listing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: string;
  location: string;
  status: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type ListingsResponse = ApiResponse<Listing[]>;

function EditListingContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const listingId = params.id;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [selectedProductFiles, setSelectedProductFiles] = useState<File[]>([]);
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("new");
  const [location, setLocation] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const [listingResult, categoryResponse] = await Promise.all([
          apiFetch<ListingsResponse>(
            "/api/sellers/my-listings?page=1&limit=50",
          ),
          fetch(`${API_URL}/api/categories`, { cache: "no-store" }),
        ]);

        const categoryResult: ApiResponse<Category[]> =
          await categoryResponse.json();

        if (!categoryResponse.ok || !categoryResult.success) {
          throw new Error(categoryResult.message || "Failed to load categories.");
        }

        if (!listingResult.success || !Array.isArray(listingResult.data)) {
          throw new Error("Failed to load your listings.");
        }

        const listing = listingResult.data.find(
          (item) => item._id === listingId,
        );

        if (!listing) {
          throw new Error("Listing not found in your first 50 listings.");
        }

        if (listing.status === "sold") {
          throw new Error("Sold listings cannot be edited.");
        }

        if (cancelled) return;

        setCategories(categoryResult.data || []);
        setTitle(listing.title || "");
        setDescription(listing.description || "");
        setImageUrls(listing.images || []);
        setPrice(String(listing.price ?? ""));
        setCategoryId(String(listing.categoryId || ""));
        setCondition(listing.condition || "new");
        setLocation(listing.location || "");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load listing.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [listingId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (imageUrls.length + selectedProductFiles.length < 1) {
      setError("Please keep or upload at least one product image.");
      return;
    }

    if (imageUrls.length + selectedProductFiles.length > 10) {
      setError("Maximum 10 product images are allowed.");
      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid price.");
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

      const finalImages = [...imageUrls, ...uploadedImages];

      await apiFetch<ApiResponse<Listing>>(
        `/api/sellers/my-listings/${listingId}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            images: finalImages,
            price: numericPrice,
            categoryId,
            condition,
            location: location.trim(),
          }),
        },
      );

      router.push("/seller/listings");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/seller/dashboard" className="text-xl font-bold text-slate-900">
            Bechedaw<span className="text-emerald-600">.</span>
          </Link>
          <Link
            href="/seller/listings"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Back to My Listings
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm font-semibold text-emerald-600">SELLER PANEL</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Edit Listing</h1>

        {loading ? (
          <div className="mt-8 rounded-xl border bg-white p-8 text-center">
            Loading listing information...
          </div>
        ) : error && !title ? (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div>
              <label htmlFor="title" className="mb-2 block text-sm font-semibold text-slate-700">
                Product title
              </label>
              <input
                id="title"
                required
                minLength={3}
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>
              <textarea
                id="description"
                required
                minLength={20}
                maxLength={3000}
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <p className="mb-2 block text-sm font-semibold text-slate-700">
                Existing Product Photos
              </p>
              <div className="space-y-2">
                {imageUrls.map((url, index) => (
                  <div key={`${url}-${index}`} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                    <span className="min-w-0 truncate text-sm text-slate-600">
                      Photo {index + 1}: {url}
                    </span>
                    <button
                      type="button"
                      onClick={() => setImageUrls((current) =>
                        current.filter((_, imageIndex) => imageIndex !== index)
                      )}
                      className="shrink-0 text-sm font-semibold text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {imageUrls.length === 0 && (
                  <p className="text-sm text-slate-500">No existing photos.</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="product-files" className="mb-2 block text-sm font-semibold text-slate-700">
                Add Product Photos
              </label>
              <input
                id="product-files"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  setSelectedProductFiles((current) =>
                    [...current, ...files].slice(0, Math.max(0, 10 - imageUrls.length))
                  );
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
                <label htmlFor="price" className="mb-2 block text-sm font-semibold text-slate-700">
                  Price (AED)
                </label>
                <input
                  id="price"
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                />
              </div>

              <div>
                <label htmlFor="category" className="mb-2 block text-sm font-semibold text-slate-700">
                  Category
                </label>
                <select
                  id="category"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                >
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="condition" className="mb-2 block text-sm font-semibold text-slate-700">
                  Product condition
                </label>
                <select
                  id="condition"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                >
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </select>
              </div>

              <div>
                <label htmlFor="location" className="mb-2 block text-sm font-semibold text-slate-700">
                  Location
                </label>
                <input
                  id="location"
                  required
                  minLength={2}
                  maxLength={150}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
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
                disabled={submitting}
                className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {submitting ? "Saving..." : "Save Changes"}
              </button>

              <Link
                href="/seller/listings"
                className="rounded-lg border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700"
              >
                Cancel
              </Link>
            </div>

            <p className="text-xs text-amber-700">
              Editing will return this listing to Pending status for admin approval.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}

export default function EditListingPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 p-10 text-center text-slate-600">
          Loading edit page...
        </main>
      }
    >
      <EditListingContent />
    </Suspense>
  );
}
