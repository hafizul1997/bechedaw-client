
"use client";

import { useEffect, useState } from "react";

import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HeroSection from "@/components/layout/hero-section";
import SellerCTA from "@/components/layout/seller-cta";
import ShoppingAssistant from "@/components/ai/shopping-assistant";

import Button from "@/components/ui/button";
import CategoryCard from "@/components/ui/category-card";
import EmptyState from "@/components/ui/empty-state";
import ProductCard from "@/components/ui/product-card";
import SectionHeading from "@/components/ui/section-heading";
import Skeleton from "@/components/ui/skeleton";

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

  const [activeSearch, setActiveSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Load categories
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

  // Load marketplace listings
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

        if (activeSearch) {
          params.set("q", activeSearch);
        }

        if (categoryId) {
          params.set("categoryId", categoryId);
        }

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
  }, [activeSearch, categoryId, sort, retryCount]);

  function handleSearch(value: string) {
    setActiveSearch(value);
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function clearFilters() {
    setActiveSearch("");
    setCategoryId("");
    setSort("newest");
  }

  function retryListings() {
    setRetryCount((count) => count + 1);
  }

  const productHeading = activeSearch
    ? `Search results: ${activeSearch}`
    : categoryId
      ? "Category products"
      : "Latest products";

  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Header />

      {/* Hero */}
      <HeroSection onSearch={handleSearch} />

      {/* Categories */}
      <section
        id="categories"
        className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16"
      >
        <SectionHeading
          eyebrow="Browse by category"
          title="Explore categories"
          description="Find the products you are looking for by browsing our categories."
          action={
            <Button
              variant="ghost"
              onClick={() => {
                setCategoryId("");
                document.getElementById("products")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              View all
            </Button>
          }
        />

        {categories.length === 0 ? (
          <EmptyState
            title="No categories available"
            description="Categories will appear here when they become available."
            icon="â—‡"
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
            {categories.map((category) => (
              <CategoryCard
                key={category._id}
                name={category.name}
                image={category.image}
                active={categoryId === category._id}
                onClick={() => {
                  setCategoryId(category._id);
                  document.getElementById("products")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Products */}
      <section
        id="products"
        className="scroll-mt-20 bg-slate-50 py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="Marketplace"
            title={productHeading}
            description="Discover products listed by our sellers."
            action={
              <label className="flex flex-col gap-2 text-xs font-semibold text-slate-600 sm:flex-row sm:items-center">
                Sort products
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="newest">Newest first</option>
                  <option value="price-low">Price: Low to high</option>
                  <option value="price-high">Price: High to low</option>
                  <option value="popular">Most popular</option>
                </select>
              </label>
            }
          />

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
                <Button onClick={retryListings}>
                  Try again
                </Button>
              }
            />
          ) : listings.length === 0 ? (
            <EmptyState
              title="No products found"
              description="Try another search or explore a different category."
              icon="âŒ•"
              action={
                <Button onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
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
          )}

          <div className="mt-10 text-center">
            <a
              href="/listings"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-indigo-600 px-7 py-3 text-sm font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              Browse marketplace
            </a>
          </div>
        </div>
      </section>

      <ShoppingAssistant />
      <SellerCTA />

      <Footer />
    </main>
  );
}

