
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";

type Analytics = {
  overview: {
    totalUsers: number;
    totalSellers: number;
    totalListings: number;
    totalOrders: number;
  };
  revenue: {
    paid: number;
    refunded: number;
    pending: number;
    failed: number;
    netRevenue: number;
  };
};

type SellerApplication = {
  _id: string;
  userId: string;
  name?: string;
  email?: string;
  status: string;
  createdAt?: string;
};

type PendingListing = {
  _id: string;
  title?: string;
  name?: string;
  price?: number;
  status: string;
  createdAt?: string;
};

type AdminOrder = {
  _id: string;
  amount?: number;
  status: string;
  paymentStatus: string;
  createdAt?: string;
  buyer?: {
    name?: string;
    email?: string;
  };
  seller?: {
    name?: string;
    email?: string;
  };
};



function formatMoney(amount = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(date?: string) {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString();
}

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [listings, setListings] = useState<PendingListing[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [analyticsResult, applicationsResult, listingsResult, ordersResult] =
        await Promise.all([
          apiFetch<{ data: Analytics }>("/api/admin/analytics"),
          apiFetch<{ data: SellerApplication[] }>(
            "/api/admin/seller-applications"
          ),
          apiFetch<{ data: PendingListing[] }>(
            "/api/admin/listings/pending"
          ),
          apiFetch<{
            data: {
              orders: AdminOrder[];
              pagination: {
                total: number;
              };
            };
          }>("/api/admin/orders?page=1&limit=5"),
        ]);

      setAnalytics(analyticsResult.data);
      setApplications(
        applicationsResult.data.filter((item) => item.status === "pending")
      );
      setListings(listingsResult.data);
      setOrders(ordersResult.data.orders);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
  if (isPending) return;

  if (!session?.user) {
    router.replace("/login");
    return;
  }

  async function verifyAdmin() {
    try {
      await apiFetch<{
        success: boolean;
        data: {
          id: string;
          email: string;
          role: string;
        };
      }>("/api/admin/me");

      await loadDashboard();
    } catch {
      router.replace("/dashboard");
    }
  }

  void verifyAdmin();
}, [session, isPending, router, loadDashboard]);
  async function handleLogout() {
    await signOut();
    router.replace("/login");
    router.refresh();
  }

  async function reviewSeller(id: string, action: "approve" | "reject") {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this seller application?`
    );

    if (!confirmed) return;

    setActionLoading(id);

    try {
      await apiFetch(`/api/admin/seller-applications/${id}/${action}`, {
        method: "PATCH",
      });

      await loadDashboard();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionLoading("");
    }
  }

  async function reviewListing(id: string, action: "approve" | "reject") {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this listing?`
    );

    if (!confirmed) return;

    setActionLoading(id);

    try {
      await apiFetch(`/api/admin/listings/${id}/${action}`, {
        method: "PATCH",
      });

      await loadDashboard();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionLoading("");
    }
  }

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading admin dashboard...</p>
      </main>
    );
  }

  if (!session?.user) return null;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold text-slate-900">
            Bechedaw<span className="text-emerald-600">.</span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-medium text-slate-600 sm:block">
              Admin Panel
            </span>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-600">
              ADMINISTRATION
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-slate-600">
              Monitor and manage your Bechedaw marketplace.
            </p>
          </div>

          <button
            onClick={() => void loadDashboard()}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Refresh Data
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            Marketplace Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total Users",
                value: analytics?.overview.totalUsers ?? 0,
              },
              {
                label: "Approved Sellers",
                value: analytics?.overview.totalSellers ?? 0,
              },
              {
                label: "Total Listings",
                value: analytics?.overview.totalListings ?? 0,
              },
              {
                label: "Total Orders",
                value: analytics?.overview.totalOrders ?? 0,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>

                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {item.value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            Revenue Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Paid Revenue",
                value: analytics?.revenue.paid ?? 0,
              },
              {
                label: "Net Revenue",
                value: analytics?.revenue.netRevenue ?? 0,
              },
              {
                label: "Pending Payments",
                value: analytics?.revenue.pending ?? 0,
              },
              {
                label: "Refunded",
                value: analytics?.revenue.refunded ?? 0,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>

                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {formatMoney(item.value)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Seller Applications
            </h2>

            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {applications.length} Pending
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-5 py-4">Applicant</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr key={application._id} className="border-t">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {application.name || "Seller applicant"}
                      </p>
                      <p className="text-slate-500">
                        {application.email || application.userId}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(application.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                        Pending
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          disabled={actionLoading === application._id}
                          onClick={() =>
                            void reviewSeller(application._id, "approve")
                          }
                          className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Approve
                        </button>

                        <button
                          disabled={actionLoading === application._id}
                          onClick={() =>
                            void reviewSeller(application._id, "reject")
                          }
                          className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {applications.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      No pending seller applications.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Pending Listings
            </h2>

            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {listings.length} Pending
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {listings.map((listing) => (
                  <tr key={listing._id} className="border-t">
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {listing.title || listing.name || "Untitled listing"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {typeof listing.price === "number"
                        ? formatMoney(listing.price)
                        : "N/A"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(listing.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          disabled={actionLoading === listing._id}
                          onClick={() =>
                            void reviewListing(listing._id, "approve")
                          }
                          className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Approve
                        </button>

                        <button
                          disabled={actionLoading === listing._id}
                          onClick={() =>
                            void reviewListing(listing._id, "reject")
                          }
                          className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {listings.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      No pending listings.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            Recent Orders
          </h2>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-5 py-4">Buyer</th>
                  <th className="px-5 py-4">Seller</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Order Status</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-t">
                    <td className="px-5 py-4">
                      {order.buyer?.name || order.buyer?.email || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      {order.seller?.name || order.seller?.email || "N/A"}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {formatMoney(order.amount)}
                    </td>

                    <td className="px-5 py-4">{order.status}</td>
                    <td className="px-5 py-4">{order.paymentStatus}</td>

                    <td className="px-5 py-4">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))}

                {orders.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
