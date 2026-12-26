"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/api-fetch";

type Listing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: string;
  location: string;
  status: string;
  createdAt: string;
};

type ListingsResponse = {
  success: boolean;
  results: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  data: Listing[];
};

const statuses = [
  "all",
  "pending",
  "approved",
  "rejected",
  "sold",
];

export default function SellerListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) {
        params.set("q", search.trim());
      }

      if (status !== "all") {
        params.set("status", status);
      }

      const response = await apiFetch<ListingsResponse>(
        `/api/sellers/my-listings?${params.toString()}`,
      );

      setListings(response.data ?? []);
      setTotalPages(response.pagination?.totalPages ?? 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your listings.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadListings();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [loadListings]);

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this listing?",
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      await apiFetch(
        `/api/sellers/my-listings/${id}`,
        { method: "DELETE" },
      );

      await loadListings();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete listing.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  function changeStatus(value: string) {
    setStatus(value);
    setPage(1);
  }

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/seller/dashboard"
            className="text-xl font-bold text-slate-900"
          >
            Bechedaw<span className="text-emerald-600">.</span>
          </Link>

          <Link
            href="/seller/dashboard"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-emerald-600">
              SELLER PANEL
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              My Listings
            </h1>
            <p className="mt-2 text-slate-600">
              View and manage your marketplace products.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/seller/listings/create"
              className="rounded-lg bg-emerald-600 px-5 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-700"
            >
              + Create Listing
            </Link>

            <Link
              href="/listings"
              className="rounded-lg border border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="listing-search"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Search listings
              </label>
              <input
                id="listing-search"
                type="search"
                value={search}
                onChange={(event) => changeSearch(event.target.value)}
                placeholder="Search by product title..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label
                htmlFor="listing-status"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Filter by status
              </label>
              <select
                id="listing-status"
                value={status}
                onChange={(event) => changeStatus(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              >
                {statuses.map((item) => (
                  <option key={item} value={item}>
                    {item === "all"
                      ? "All statuses"
                      : item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mt-6">
          {loading ? (
            <div className="rounded-xl border bg-white p-10 text-center text-slate-600">
              Loading your listings...
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <h2 className="text-xl font-bold text-slate-900">
                No listings found
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                You do not have any listings matching these filters.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {listings.map((listing) => (
                <article
                  key={listing._id}
                  className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row"
                >
                  {listing.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="h-36 w-full rounded-lg bg-slate-100 object-cover sm:w-44"
                    />
                  ) : (
                    <div className="flex h-36 w-full items-center justify-center rounded-lg bg-slate-100 text-sm text-slate-400 sm:w-44">
                      No image
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-slate-900">
                        {listing.title}
                      </h2>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                        {listing.status}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {listing.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                      <span className="font-semibold text-emerald-700">
                        {listing.price.toLocaleString()} AED
                      </span>
                      <span className="capitalize">
                        {listing.condition}
                      </span>
                      <span>{listing.location}</span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      {listing.status !== "sold" && (
                        <Link
                          href={`/seller/listings/edit/${listing._id}`}
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                        >
                          Edit
                        </Link>
                      )}

                      <Link
                        href={`/listings/${listing._id}`}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        View listing
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(listing._id)}
                        disabled={deletingId === listing._id}
                        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === listing._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
          >
            Previous
          </button>

          <p className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </p>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </main>
  );
}


