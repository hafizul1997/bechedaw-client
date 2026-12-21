"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import Button from "@/components/ui/button";

interface HeroSectionProps {
  onSearch: (value: string) => void;
}

export default function HeroSection({ onSearch }: HeroSectionProps) {
  const [search, setSearch] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(search.trim());
  }

  return (
    <section className="overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 md:grid-cols-2 md:py-28">
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-indigo-200 sm:text-sm">
            Welcome to Bechedaw
          </p>

          <h1 className="max-w-xl text-4xl font-black leading-tight sm:text-5xl md:text-6xl">
            Buy and sell.
            <br />
            <span className="text-orange-300">Simply better.</span>
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-7 text-indigo-100 sm:text-base md:text-lg">
            Discover amazing products, find great deals, and connect with
            sellers in one simple marketplace.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
          >
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="What are you looking for?"
              aria-label="Search products"
              className="min-h-12 min-w-0 flex-1 rounded-xl px-4 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <Button type="submit" variant="secondary" className="min-h-12 px-7">
              Search
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-800 transition hover:bg-indigo-50"
            >
              Start selling
            </Link>

            <a
              href="#products"
              className="rounded-xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Explore products
            </a>
          </div>
        </div>

        <div className="hidden md:block">
          <div className="relative mx-auto max-w-md rounded-3xl border border-white/20 bg-white/10 p-7 shadow-2xl backdrop-blur">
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
                  { icon: "▣", label: "Electronics" },
                  { icon: "◇", label: "Fashion" },
                  { icon: "⌂", label: "Home" },
                  { icon: "✧", label: "Lifestyle" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-5 text-center"
                  >
                    <div className="text-4xl text-indigo-600">{item.icon}</div>
                    <p className="mt-2 text-sm font-bold">{item.label}</p>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-center text-sm text-slate-500">
                Your marketplace. Your opportunities.
              </p>
            </div>

            <div className="absolute -bottom-4 -right-4 rounded-xl bg-orange-400 px-4 py-3 text-sm font-bold text-white shadow-lg">
              Buy · Sell · Discover
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}