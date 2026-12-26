"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";

type SellerUser = {
  role?: string;
  sellerStatus?: string;
};

type SellerStats = {
  listings: {
    totalListings: number;
    pending: number;
    approved: number;
    rejected: number;
    sold: number;
  };
  orders: {
    totalOrders: number;
    paidOrders: number;
    completedOrders: number;
    totalRevenue: number;
  };
};

type StatsResponse = {
  success: boolean;
  data: SellerStats;
};

type ApplicationResponse = {
  success: boolean;
  data: {
    status?: string;
  };
};

export default function SellerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [sellerStatus, setSellerStatus] = useState("unknown");
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const user = session.user as typeof session.user & SellerUser;

    if (user.role !== "seller") {
      router.replace("/dashboard");
      return;
    }

    let active = true;

    async function loadDashboard() {
      setSellerStatus(user.sellerStatus || "unknown");

      try {
        // Get the latest application status from the backend.
        try {
          const application = await apiFetch<ApplicationResponse>(
            "/api/sellers/application-status"
          );

          if (active && application.data?.status) {
            setSellerStatus(application.data.status);
          }
        } catch {
          // Keep the session status as fallback.
        }

        const currentStatus =
          await apiFetch<ApplicationResponse>(
            "/api/sellers/application-status"
          ).then((response) => response.data?.status).catch(
            () => user.sellerStatus
          );

        if (currentStatus === "approved" || user.sellerStatus === "approved") {
          const response = await apiFetch<StatsResponse>(
            "/api/sellers/stats"
          );

          if (active) {
            setStats(response.data);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load seller statistics."
          );
        }
      } finally {
        if (active) setStatsLoading(false);
      }
    }

    void loadDashboard();

    return () => {
      active = false;
    };
  }, [isPending, session, router]);

  async function handleLogout() {
    await signOut();
    router.replace("/login");
    router.refresh();
  }

  function formatPrice(amount: number) {
    return new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 2,
    }).format(amount || 0);
  }

  if (isPending || !session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        Loading seller dashboard...
      </main>
    );
  }

  const user = session.user as typeof session.user & SellerUser;
  const isApproved = sellerStatus === "approved";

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
          Welcome, {user.name}!
        </h1>

        <p className="mt-2 text-slate-600">
          Manage your seller account and marketplace activities.
        </p>

        {!isApproved ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="text-lg font-bold text-amber-900">
              Seller application {sellerStatus === "rejected" ? "rejected" : "pending"}
            </h2>

            <p className="mt-2 text-sm text-amber-800">
              {sellerStatus === "rejected"
                ? "Your application was rejected. Please contact the administrator for further information."
                : "Your seller application is waiting for admin approval. Seller features will become available after approval."}
            </p>

            <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold capitalize text-amber-800">
              {sellerStatus}
            </span>

            {sellerStatus === "none" && (
              <div className="mt-5">
                <Link
                  href="/seller/apply"
                  className="inline-block rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Apply to Become a Seller
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
            <h2 className="text-lg font-bold text-emerald-900">
              Your seller account is approved!
            </h2>
            <p className="mt-2 text-sm text-emerald-800">
              You can now manage your listings and customer sales.
            </p>
          </div>
        )}

        {isApproved && (
          <>
            <div className="mt-10 flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900">
                Business Overview
              </h2>
              {statsLoading && (
                <span className="text-sm text-slate-500">
                  Loading statistics...
                </span>
              )}
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {stats && (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border bg-white p-6">
                  <p className="text-sm text-slate-500">Total Listings</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {stats.listings.totalListings}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                  <p className="text-sm text-slate-500">Pending Listings</p>
                  <p className="mt-2 text-3xl font-bold text-amber-600">
                    {stats.listings.pending}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                  <p className="text-sm text-slate-500">Total Orders</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {stats.orders.totalOrders}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                  <p className="text-sm text-slate-500">Paid Revenue</p>
                  <p className="mt-2 text-3xl font-bold text-emerald-700">
                    {formatPrice(stats.orders.totalRevenue)} BDT
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                  <p className="text-sm text-slate-500">Approved Listings</p>
                  <p className="mt-2 text-3xl font-bold text-emerald-700">
                    {stats.listings.approved}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                  <p className="text-sm text-slate-500">Sold Listings</p>
                  <p className="mt-2 text-3xl font-bold text-indigo-700">
                    {stats.listings.sold}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                  <p className="text-sm text-slate-500">Paid Orders</p>
                  <p className="mt-2 text-3xl font-bold text-emerald-700">
                    {stats.orders.paidOrders}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-6">
                  <p className="text-sm text-slate-500">Completed Orders</p>
                  <p className="mt-2 text-3xl font-bold text-indigo-700">
                    {stats.orders.completedOrders}
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              My Listings
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Create, view and manage your products.
            </p>
            {isApproved && (
              <Link
                href="/seller/listings"
                className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
              >
                Manage Listings →
              </Link>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              My Sales
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              View customer orders, payment status and shipments.
            </p>
            {isApproved && (
              <Link
                href="/seller/sales"
                className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline"
              >
                Manage Sales →
              </Link>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Seller Status
            </h2>
            <p className="mt-2 text-sm font-semibold capitalize text-slate-700">
              {sellerStatus}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
