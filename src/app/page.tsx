"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Category {
  _id: string;
  name: string;
  image?: string;
  description?: string;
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
}

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        console.error("Could not load categories");
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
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
          page: "1",
          limit: "12",
          sort,
        });

        if (activeSearch) params.set("q", activeSearch);
        if (categoryId) params.set("categoryId", categoryId);

        const response = await fetch(
          `${API_URL}/api/listings?${params.toString()}`
        );

        const result: ApiResponse<Listing[]> = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load products.");
        }

        setListings(result.data || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
        setListings([]);
      } finally {
        setLoading(false);
      }
    }

    loadListings();
  }, [activeSearch, categoryId, sort]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActiveSearch(search.trim());
  }

  function formatPrice(price: number) {
    return new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 2,
    }).format(price);
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="text-2xl font-black tracking-tight text-indigo-600">
            Bechedaw<span className="text-orange-500">.</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <Link href="/" className="hover:text-indigo-600">
              Home
            </Link>
            <a href="#categories" className="hover:text-indigo-600">
              Categories
            </a>
            <a href="#products" className="hover:text-indigo-600">
              Products
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-indigo-200">
              Welcome to Bechedaw
            </p>

            <h1 className="max-w-xl text-4xl font-black leading-tight md:text-6xl">
              Buy and sell.
              <br />
              <span className="text-orange-300">Simply better.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-indigo-100 md:text-lg">
              Discover amazing products, find great deals, and connect with
              sellers in one simple marketplace.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-9 flex max-w-xl flex-col gap-2 rounded-xl bg-white p-2 shadow-xl sm:flex-row"
            >
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="What are you looking for?"
                className="min-w-0 flex-1 rounded-lg px-4 py-3 text-sm text-slate-900 outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-orange-500 px-7 py-3 text-sm font-bold text-white hover:bg-orange-600"
              >
                Search
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="rounded-lg bg-white px-5 py-3 text-sm font-bold text-indigo-800 hover:bg-indigo-50"
              >
                Start selling
              </Link>
              <a
                href="#products"
                className="rounded-lg border border-white/40 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
              >
                Explore products
              </a>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="relative mx-auto max-w-md rounded-3xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur">
              <div className="rounded-2xl bg-white p-7 text-slate-900">
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-sm font-bold text-indigo-600">
                    BECHEDAW MARKETPLACE
                  </span>
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                    Explore
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ["📱", "Electronics"],
                    ["👕", "Fashion"],
                    ["🏠", "Home"],
                    ["🚲", "Lifestyle"],
                  ].map(([emoji, label]) => (
                    <div
                      key={label}
                      className="rounded-xl bg-slate-50 p-5 text-center"
                    >
                      <div className="text-4xl">{emoji}</div>
                      <p className="mt-2 text-sm font-bold">{label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-6 text-center text-sm text-slate-500">
                  Your marketplace. Your opportunities.
                </p>
              </div>
              <div className="absolute -bottom-5 -right-5 rounded-xl bg-orange-400 px-5 py-3 font-bold text-white shadow-lg">
                Buy • Sell • Discover
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto w-full max-w-7xl px-5 py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">
              Browse by category
            </p>
            <h2 className="mt-2 text-3xl font-black text-slate-900">
              Explore categories
            </h2>
          </div>
          <button
            onClick={() => setCategoryId("")}
            className="text-sm font-semibold text-indigo-600 hover:underline"
          >
            View all
          </button>
        </div>

        {categories.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-sm text-slate-500">
            Categories will appear here when available.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => {
                  setCategoryId(category._id);
                  document
                    .getElementById("products")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`overflow-hidden rounded-xl border bg-white text-left transition hover:-translate-y-1 hover:shadow-lg ${
                  categoryId === category._id
                    ? "border-indigo-500 ring-2 ring-indigo-100"
                    : "border-slate-200"
                }`}
              >
                {category.image ? (
                  <div
                    className="h-24 bg-cover bg-center"
                    style={{ backgroundImage: `url("${category.image}")` }}
                  />
                ) : (
                  <div className="flex h-24 items-center justify-center bg-indigo-50 text-3xl">
                    🛍️
                  </div>
                )}
                <div className="p-4">
                  <p className="font-bold text-slate-800">{category.name}</p>
                  <p className="mt-1 text-xs text-slate-500">Explore products</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Products */}
      <section id="products" className="bg-slate-100 py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">
                Marketplace
              </p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">
                {activeSearch
                  ? `Search results: ${activeSearch}`
                  : categoryId
                    ? "Category products"
                    : "Latest products"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Discover products listed by our sellers.
              </p>
            </div>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="newest">Newest first</option>
              <option value="price-low">Price: Low to high</option>
              <option value="price-high">Price: High to low</option>
              <option value="popular">Most popular</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse rounded-xl bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <button
                onClick={() => setActiveSearch((value) => value + " ")}
                className="mt-4 text-sm font-bold text-indigo-600"
              >
                Try again
              </button>
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-xl bg-white px-6 py-16 text-center">
              <div className="text-5xl">🔎</div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No products found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try another search or explore a different category.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveSearch("");
                  setCategoryId("");
                }}
                className="mt-5 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-bold text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
              {listings.map((listing) => (
                <Link
                  key={listing._id}
                  href={`/listings/${listing._id}`}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative flex h-44 items-center justify-center bg-slate-100 sm:h-52">
                    {listing.images?.[0] ? (
                      <div
                        className="h-full w-full bg-cover bg-center transition duration-300 group-hover:scale-105"
                        style={{
                          backgroundImage: `url("${listing.images[0]}")`,
                        }}
                      />
                    ) : (
                      <span className="text-5xl">📦</span>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold capitalize text-slate-700">
                      {listing.condition}
                    </span>
                  </div>

                  <div className="p-4">
                    <h3 className="line-clamp-1 font-bold text-slate-900 group-hover:text-indigo-600">
                      {listing.title}
                    </h3>
                    <p className="mt-2 text-xl font-black text-indigo-600">
                      ৳{formatPrice(listing.price)}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate">📍 {listing.location}</span>
                      <span>{listing.views ?? 0} views</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              href="/listings"
              className="inline-flex rounded-lg border border-indigo-600 px-7 py-3 text-sm font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
            >
              Browse marketplace
            </Link>
          </div>
        </div>
      </section>

      {/* Seller CTA */}
      <section className="mx-auto w-full max-w-7xl px-5 py-16">
        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-indigo-950 p-8 text-center text-white md:flex-row md:p-12 md:text-left">
          <div>
            <h2 className="text-2xl font-black md:text-3xl">
              Have something to sell?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-200">
              Join Bechedaw, apply for a seller account, and start reaching
              customers through our marketplace.
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 rounded-lg bg-orange-500 px-7 py-3 font-bold text-white hover:bg-orange-600"
          >
            Become a seller
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-950 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-9 sm:flex-row sm:items-center">
          <div>
            <Link href="/" className="text-xl font-black text-white">
              Bechedaw<span className="text-orange-500">.</span>
            </Link>
            <p className="mt-2 text-sm text-slate-400">
              A better place to buy and sell.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm">
            <Link href="/login" className="hover:text-white">
              Login
            </Link>
            <Link href="/register" className="hover:text-white">
              Register
            </Link>
            <a href="#categories" className="hover:text-white">
              Categories
            </a>
            <a href="#products" className="hover:text-white">
              Products
            </a>
          </div>
        </div>
        <div className="border-t border-white/10 px-5 py-4 text-center text-xs text-slate-500">
         © 2026 Bechedaw. All rights reserved.
        </div>
      </footer>
    </main>
  );
}