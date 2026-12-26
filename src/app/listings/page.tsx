"use client";

import { FormEvent, useEffect, useState } from "react";

import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import ProductCard from "@/components/ui/product-card";
import SectionHeading from "@/components/ui/section-heading";
import Skeleton from "@/components/ui/skeleton";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 24;

interface Category {
  _id: string;
  name: string;
}

interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: string;
  location: string;
  views?: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function ListingsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialCategoryId = params.get("categoryId") || "";
    if (initialCategoryId) {
      setCategoryId(initialCategoryId);
      setPage(1);
    }
  }, []);
  const [sort, setSort] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [condition, setCondition] = useState("");
  const [location, setLocation] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    async function loadCategories() {
      if (!API_URL) return;

      try {
        const response = await fetch(`${API_URL}/api/categories`);
        const result: ApiResponse<Category[]> = await response.json();

        if (response.ok && result.success) {
          setCategories(result.data || []);
        }
      } catch {
        console.error("Could not load categories.");
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadListings() {
      if (!API_URL) {
        setError("API URL is not configured.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
          sort,
        });

        if (search.trim()) params.set("q", search.trim());
        if (categoryId) params.set("categoryId", categoryId);
        if (minPrice.trim()) params.set("minPrice", minPrice.trim());
        if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
        if (condition) params.set("condition", condition);
        if (location.trim()) params.set("location", location.trim());

        const response = await fetch(
          `${API_URL}/api/listings?${params.toString()}`,
          { signal: controller.signal }
        );

        const result: ApiResponse<Listing[]> = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load listings.");
        }

        setListings(result.data || []);
        setTotalProducts(result.pagination?.total ?? result.data.length);
        setTotalPages(Math.max(1, result.pagination?.totalPages ?? 1));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
        setListings([]);
        setTotalProducts(0);
        setTotalPages(1);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadListings();

    return () => controller.abort();
  }, [
    search,
    categoryId,
    sort,
    minPrice,
    maxPrice,
    condition,
    location,
    page,
    retryCount,
  ]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput);
  }

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setCategoryId("");
    setSort("newest");
    setMinPrice("");
    setMaxPrice("");
    setCondition("");
    setLocation("");
    setPage(1);
  }

  const heading = search
    ? `Results for "${search}"`
    : categoryId
      ? "Filtered products"
      : "All marketplace products";

  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Header />

      <section className="bg-gradient-to-br from-indigo-50 via-white to-blue-50 px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
            Bechedaw Marketplace
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Discover your next great find.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Explore products from sellers and find what you need at the right price.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
          >
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <Button type="submit">Search products</Button>
          </form>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <SectionHeading
          eyebrow="Explore"
          title={heading}
          description="Browse available products and discover something you love."
        />

        <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
            Category
            <select
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setPage(1);
              }}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
            Sort by
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="newest">Newest first</option>
              <option value="price-low">Price: Low to high</option>
              <option value="price-high">Price: High to low</option>
              <option value="popular">Most popular</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
            Condition
            <select
              value={condition}
              onChange={(event) => {
                setCondition(event.target.value);
                setPage(1);
              }}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">Any condition</option>
              <option value="new">New</option>
              <option value="like-new">Like new</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
            Minimum price (AED)
            <input
              type="number"
              min="0"
              step="0.01"
              value={minPrice}
              onChange={(event) => {
                setMinPrice(event.target.value);
                setPage(1);
              }}
              placeholder="e.g. 50"
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
            Maximum price (AED)
            <input
              type="number"
              min="0"
              step="0.01"
              value={maxPrice}
              onChange={(event) => {
                setMaxPrice(event.target.value);
                setPage(1);
              }}
              placeholder="e.g. 1000"
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
            Location
            <input
              type="text"
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
                setPage(1);
              }}
              placeholder="e.g. Dubai"
              maxLength={150}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <div className="flex items-end sm:col-span-2 lg:col-span-3">
            <Button
              variant="outline"
              onClick={clearFilters}
              className="w-full"
            >
              Clear all filters
            </Button>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            {loading
              ? "Loading products..."
              : `${totalProducts} products found`}
          </p>
          {!loading && totalPages > 1 && (
            <p className="text-sm text-slate-500">
              Page {page} of {totalPages}
            </p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <Skeleton className="aspect-[4/3] rounded-none" />
                <div className="space-y-3 p-4">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState
            title="Unable to load products"
            description={error}
            icon="!"
            action={
              <Button onClick={() => setRetryCount((count) => count + 1)}>
                Try again
              </Button>
            }
          />
        ) : listings.length === 0 ? (
          <EmptyState
            title="No products found"
            description="We couldn't find any products matching your search. Try changing your filters."
            icon="◇"
            action={
              <Button onClick={clearFilters}>Clear filters</Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {listings.map((listing) => (
                <ProductCard
                  key={listing._id}
                  id={listing._id}
                  title={listing.title}
                  price={listing.price}
                  image={listing.images?.[0]}
                  condition={listing.condition}
                  location={listing.location}
                  views={listing.views ?? 0}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Product pagination"
                className="mt-10 flex flex-wrap items-center justify-center gap-3"
              >
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => {
                    setPage((current) => Math.max(1, current - 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm font-medium text-slate-600">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() => {
                    setPage((current) => Math.min(totalPages, current + 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      <Footer />
    </main>
  );
}


