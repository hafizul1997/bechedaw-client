"use client";

import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" onClick={closeMenu} className="shrink-0 text-2xl font-black tracking-tight text-indigo-600">
          Bechedaw<span className="text-orange-500">.</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
          <Link href="/">Home</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/#products">Products</Link>
          <Link href="/listings">Marketplace</Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Login
          </Link>
          <Link href="/register" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
            Sign up
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-xl md:hidden"
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <nav className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            <Link href="/" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100">
              Home
            </Link>
            <Link href="/#categories" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100">
              Categories
            </Link>
            <Link href="/#products" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100">
              Products
            </Link>
            <Link href="/listings" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100">
              Marketplace
            </Link>

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <Link href="/login" onClick={closeMenu} className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold">
                Login
              </Link>
              <Link href="/register" onClick={closeMenu} className="rounded-xl bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white">
                Sign up
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
