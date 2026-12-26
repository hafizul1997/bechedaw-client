import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto bg-slate-950 text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center">
        <div>
          <Link href="/" className="text-2xl font-black text-white">
            Bechedaw<span className="text-orange-500">.</span>
          </Link>
          <p className="mt-2 text-sm text-slate-400">
            A better place to buy and sell.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <Link href="/login" className="hover:text-white">Login</Link>
          <Link href="/register" className="hover:text-white">Register</Link>
          <Link href="/categories" className="hover:text-white">Categories</Link>
          <Link href="/#products" className="hover:text-white">Products</Link>
          <Link href="/listings" className="hover:text-white">Marketplace</Link>
          <Link href="/about" className="hover:text-white">About</Link>
          <Link href="/contact" className="hover:text-white">Contact</Link>
        </nav>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-slate-500">
        © 2026 Bechedaw. All rights reserved.
      </div>
    </footer>
  );
}

