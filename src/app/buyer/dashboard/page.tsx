
"use client";

import Link from "next/link";
import { useSession, signOut } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function BuyerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  async function handleLogout() {
    await signOut();
    router.replace("/login");
    router.refresh();
  }

  if (isPending || !session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        Loading dashboard...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold text-slate-900">
            Bechedaw<span className="text-emerald-600">.</span>
          </Link>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-12">
        <div>
          <p className="text-sm font-medium text-emerald-600">
            BUYER DASHBOARD
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Welcome, {session.user.name}!
          </h1>

          <p className="mt-2 text-slate-600">
            Manage your account and explore the Bechedaw marketplace.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/listings"
            className="rounded-xl border border-slate-200 bg-white p-6 transition hover:border-emerald-500 hover:shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              Browse Products
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Explore products available in the marketplace.
            </p>
          </Link>

          <Link
            href="/buyer/orders"
            className="rounded-xl border border-slate-200 bg-white p-6 transition hover:border-emerald-500 hover:shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              My Orders
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              View and manage your purchases.
            </p>
          </Link>

          <Link
            href="/buyer/profile"
            className="rounded-xl border border-slate-200 bg-white p-6 transition hover:border-emerald-500 hover:shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              My Profile
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              View your personal account information.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
