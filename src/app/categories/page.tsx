"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        if (!API_URL) throw new Error("API URL is not configured.");
        const response = await fetch(`${API_URL}/api/categories`);
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load categories.");
        }
        setCategories(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load categories.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Header />
      <section className="mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">Explore</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Product Categories</h1>
        <p className="mt-3 text-slate-600">Browse available categories and discover products.</p>

        {loading ? (
          <p className="mt-10 text-slate-500">Loading categories...</p>
        ) : error ? (
          <p role="alert" className="mt-10 text-red-600">{error}</p>
        ) : categories.length === 0 ? (
          <p className="mt-10 text-slate-500">No categories are currently available.</p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/listings?categoryId=${encodeURIComponent(category._id)}`}
                className="overflow-hidden rounded-2xl border border-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
              >
                {category.image ? (
                  <img src={category.image} alt={category.name} className="h-36 w-full object-cover" />
                ) : (
                  <div className="flex h-36 items-center justify-center bg-indigo-50 text-3xl font-bold text-indigo-300">
                    {category.name.charAt(0)}
                  </div>
                )}
                <div className="p-4">
                  <h2 className="font-bold text-slate-900">{category.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{category.description || "Explore products"}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </main>
  );
}
