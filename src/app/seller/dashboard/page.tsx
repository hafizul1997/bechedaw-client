
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth/auth-client";

type SellerUser = {
  role?: string;
  sellerStatus?: string;
};

export default function SellerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  async function handleLogout() {
    await signOut();
    router.replace("/login");
    router.refresh();
  }

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        Loading seller dashboard...
      </main>
    );
  }

  if (!session?.user) {
    router.replace("/login");
    return null;
  }

  const user = session.user as typeof session.user & SellerUser;

  if (user.role !== "seller") {
    router.replace("/dashboard");
    return null;
  }

  const isApproved = user.sellerStatus === "approved";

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
        <p className="text-sm font-semibold text-emerald-600">
          SELLER DASHBOARD
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Welcome, {session.user.name}!
        </h1>

        <p className="mt-2 text-slate-600">
          Manage your seller account and marketplace activities.
        </p>

        {!isApproved ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="text-lg font-bold text-amber-900">
              Seller application pending
            </h2>

            <p className="mt-2 text-sm text-amber-800">
              Your seller application is waiting for admin approval.
              You can access seller features after your application
              has been approved.
            </p>

            <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              Pending approval
            </span>
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
            <h2 className="text-lg font-bold text-emerald-900">
              Your seller account is approved!
            </h2>

            <p className="mt-2 text-sm text-emerald-800">
              You can now manage your listings and sales.
            </p>
          </div>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              My Listings
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              View and manage your products.
            </p>

            {isApproved && (
              <Link
                href="/seller/listings"
                className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
              >
                Manage listings →
              </Link>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              My Sales
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              View your orders and sales.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Seller Status
            </h2>

            <p className="mt-2 text-sm font-semibold text-amber-700">
              {user.sellerStatus ?? "Unknown"}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
