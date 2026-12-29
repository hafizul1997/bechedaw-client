"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";
import { toast } from "sonner";
import { Users, Store, Package, ShoppingCart, Wallet, TrendingUp, Clock3, RotateCcw, FolderTree, UserRound, LogOut, RefreshCw, Check, X, Trash2 } from "lucide-react";

type AdminProfileData = {
  name: string;
  image: string | null;
};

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

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();

  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-emerald-100 text-emerald-800",
    paid: "bg-emerald-100 text-emerald-800",
    completed: "bg-emerald-100 text-emerald-800",
    rejected: "bg-red-100 text-red-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-blue-100 text-blue-800",
    cancelled: "bg-slate-100 text-slate-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${
        styles[normalized] || "bg-slate-100 text-slate-700"
      }`}
    >
      {status}
    </span>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [adminProfile, setAdminProfile] = useState<AdminProfileData | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [listings, setListings] = useState<PendingListing[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const loadAdminProfile = useCallback(async () => {
    const response = await apiFetch<{ data: AdminProfileData }>(
      "/api/admin/profile"
    );
    setAdminProfile(response.data);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        analyticsResult,
        applicationsResult,
        listingsResult,
        ordersResult,
      ] = await Promise.all([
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
        applicationsResult.data.filter(
          (item) => item.status === "pending"
        )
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

        await loadAdminProfile();
        await loadDashboard();
      } catch {
        router.replace("/dashboard");
      }
    }

    void verifyAdmin();
  }, [session, isPending, router, loadDashboard, loadAdminProfile]);

  useEffect(() => {
    const handleProfileUpdate = () => {
      void loadAdminProfile().catch((err) => {
        console.error("Could not refresh admin profile:", err);
      });
    };

    window.addEventListener("bechedaw:profile-updated", handleProfileUpdate);

    return () => {
      window.removeEventListener("bechedaw:profile-updated", handleProfileUpdate);
    };
  }, [loadAdminProfile]);

  async function handleLogout() {
    try {
      await signOut();
      toast.success("Logged out successfully.", { duration: 6000 });
      await new Promise((resolve) => setTimeout(resolve, 1500));
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.", { duration: 8000 });
    }
  }

  async function reviewSeller(
    id: string,
    action: "approve" | "reject"
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this seller application?`
    );

    if (!confirmed) return;

    setActionLoading(id);

    try {
      await apiFetch(`/api/admin/seller-applications/${id}/${action}`, {
        method: "PATCH",
      });

      toast.success(
        action === "approve"
          ? "Seller application approved successfully."
          : "Seller application rejected successfully."
      );

      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionLoading("");
    }
  }
  async function reviewListing(
    id: string,
    action: "approve" | "reject"
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this listing?`
    );

    if (!confirmed) return;

    setActionLoading(id);

    try {
      await apiFetch(`/api/admin/listings/${id}/${action}`, {
        method: "PATCH",
      });

      toast.success(
        action === "approve"
          ? "Listing approved successfully."
          : "Listing rejected successfully."
      );

      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionLoading("");
    }
  }
  async function deleteListing(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this listing?"
    );

    if (!confirmed) return;

    setActionLoading(id);

    try {
      await apiFetch(`/api/admin/listings/${id}`, {
        method: "DELETE",
      });

      toast.success("Listing deleted successfully.");
      await loadDashboard();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete listing."
      );
    } finally {
      setActionLoading("");
    }
  }
  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <span className="text-sm font-medium text-slate-600">
            Loading admin dashboard...
          </span>
        </div>
      </main>
    );
  }

  if (!session?.user) return null;

  const overviewCards = [
    {
      label: "Total Users",
      value: analytics?.overview.totalUsers ?? 0,
      icon: Users,
      tone: "indigo",
    },
    {
      label: "Approved Sellers",
      value: analytics?.overview.totalSellers ?? 0,
      icon: Store,
      tone: "emerald",
    },
    {
      label: "Total Listings",
      value: analytics?.overview.totalListings ?? 0,
      icon: Package,
      tone: "blue",
    },
    {
      label: "Total Orders",
      value: analytics?.overview.totalOrders ?? 0,
      icon: ShoppingCart,
      tone: "amber",
    },
  ];

  const revenueCards = [
    {
      label: "Paid Revenue",
      value: analytics?.revenue.paid ?? 0,
      icon: Wallet,
      tone: "emerald",
    },
    {
      label: "Net Revenue",
      value: analytics?.revenue.netRevenue ?? 0,
      icon: TrendingUp,
      tone: "indigo",
    },
    {
      label: "Pending Payments",
      value: analytics?.revenue.pending ?? 0,
      icon: Clock3,
      tone: "amber",
    },
    {
      label: "Refunded",
      value: analytics?.revenue.refunded ?? 0,
      icon: RotateCcw,
      tone: "blue",
    },
  ];

  const iconStyles: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-700",
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="shrink-0 text-2xl font-extrabold tracking-tight text-slate-900"
          >
            Bechedaw<span className="text-indigo-600">.</span>
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <Link
              href="/admin/categories"
              className="rounded-xl bg-indigo-50 px-3 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 sm:px-4 sm:text-sm"
            >
              <FolderTree size={16} className="mr-1.5 inline" />
              Categories
            </Link>

            <Link
              href="/admin/users"
              className="rounded-xl bg-indigo-50 px-3 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 sm:px-4 sm:text-sm"
            >
              <Users size={16} className="mr-1.5 inline" />
              Manage Users
            </Link>

            <Link
              href="/admin/profile"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 sm:px-4 sm:text-sm"
            >
              <UserRound size={16} className="mr-1.5 inline" />
              My Profile
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-4 sm:text-sm"
            >
              <LogOut size={16} className="mr-1.5 inline" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <section className="relative isolate overflow-hidden rounded-3xl bg-indigo-700 px-6 py-9 shadow-lg shadow-indigo-900/10 sm:px-10 sm:py-12 lg:px-12">
          <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-indigo-500/40 blur-2xl" />
          <div className="absolute -bottom-28 right-1/4 -z-10 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-indigo-50">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                ADMINISTRATION
              </span>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Admin Dashboard
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
                Monitor your marketplace, manage sellers and listings, and
                review customer orders from one central workspace.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={() => void loadDashboard()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-50"
                >
                  Refresh Data
                  <RefreshCw size={17} />
                </button>

                <Link
                  href="/admin/categories"
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <FolderTree size={17} className="mr-2" />
                  Manage Categories
                </Link>

                <Link
                  href="/admin/users"
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <Users size={17} className="mr-2" />
                  Manage Users
                </Link>
              </div>
            </div>

            <div className="hidden h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-white/30 bg-white/10 text-6xl font-bold text-white/90 shadow-xl lg:flex">
              {adminProfile?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={adminProfile.image}
                  alt="Admin profile picture"
                  className="h-full w-full rounded-full object-cover"
                  onError={() => {
                    setAdminProfile((current) =>
                      current ? { ...current, image: null } : current
                    );
                  }}
                />
              ) : (
                (adminProfile?.name || session?.user?.name || "A")
                  .charAt(0)
                  .toUpperCase()
              )}
            </div>
          </div>
        </section>

        {error && (
          <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center">
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={() => void loadDashboard()}
              className="w-fit rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        <section className="mt-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
              Marketplace performance
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Marketplace Overview
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Actual platform statistics from your marketplace.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {overviewCards.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                      {item.value.toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-extrabold ${iconStyles[item.tone]}`}
                  >
                    <item.icon size={22} strokeWidth={1.9} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
              Financial performance
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Revenue Overview
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Payment and revenue information reported by the backend.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {revenueCards.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">
                    {item.label}
                  </p>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyles[item.tone]}`}>
                    <item.icon size={20} strokeWidth={1.9} />
                  </span>
                </div>
                <p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-slate-900">
                  {formatMoney(item.value)}
                </p>
                <div className={`mt-4 h-1.5 w-12 rounded-full ${item.tone === "emerald" ? "bg-emerald-400" : item.tone === "amber" ? "bg-amber-400" : item.tone === "blue" ? "bg-blue-400" : "bg-indigo-400"}`} />
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
                Seller management
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Seller Applications
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review and decide on seller applications.
              </p>
            </div>

            <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800">
              {applications.length} Pending
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Applicant</th>
                    <th className="px-5 py-4 font-bold">Date</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map((application) => (
                    <tr
                      key={application._id}
                      className="border-t border-slate-100 transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {application.name || "Seller applicant"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {application.email || application.userId}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(application.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status="pending" />
                      </td>

                      <td className="px-5 py-4 align-middle">
  <div className="flex items-center justify-center gap-3 whitespace-nowrap">
    <button
      type="button"
      disabled={actionLoading === application._id}
      onClick={() =>
        void reviewSeller(application._id, "approve")
      }
      className="inline-flex h-[42px] w-[112px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {actionLoading === application._id ? (
        "Processing..."
      ) : (
        <>
          <Check size={16} strokeWidth={2.5} />
          Approve
        </>
      )}
    </button>

    <button
      type="button"
      disabled={actionLoading === application._id}
      onClick={() =>
        void reviewSeller(application._id, "reject")
      }
      className="inline-flex h-[42px] w-[112px] items-center justify-center gap-2 rounded-xl bg-rose-600 px-3 text-sm font-semibold text-white shadow-sm shadow-rose-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-rose-700 hover:shadow-md hover:shadow-rose-600/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {actionLoading === application._id ? (
        "Processing..."
      ) : (
        <>
          <X size={16} strokeWidth={2.5} />
          Reject
        </>
      )}
    </button>
  </div>
</td>
                    </tr>
                  ))}

                  {applications.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-10 text-center text-sm text-slate-500"
                      >
                        No pending seller applications.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
                Product moderation
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Pending Listings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Approve, reject or delete marketplace listings.
              </p>
            </div>

            <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800">
              {listings.length} Pending
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Product</th>
                    <th className="px-5 py-4 font-bold">Price</th>
                    <th className="px-5 py-4 font-bold">Date</th>
                    <th className="px-5 py-4 font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {listings.map((listing) => (
                    <tr
                      key={listing._id}
                      className="border-t border-slate-100 transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {listing.title || listing.name || "Untitled listing"}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700">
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
                            className="inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <><Check size={14} /> Approve</>
                          </button>

                          <button
                            disabled={actionLoading === listing._id}
                            onClick={() =>
                              void reviewListing(listing._id, "reject")
                            }
                            className="inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <><X size={14} /> Reject</>
                          </button>

                          <button
                            disabled={actionLoading === listing._id}
                            onClick={() => void deleteListing(listing._id)}
                            className="inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <><Trash2 size={14} /> Delete</>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {listings.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-10 text-center text-sm text-slate-500"
                      >
                        No pending listings.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
              Order monitoring
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Recent Orders
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest customer orders and payment information.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Buyer</th>
                    <th className="px-5 py-4 font-bold">Seller</th>
                    <th className="px-5 py-4 font-bold">Amount</th>
                    <th className="px-5 py-4 font-bold">Order Status</th>
                    <th className="px-5 py-4 font-bold">Payment</th>
                    <th className="px-5 py-4 font-bold">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-t border-slate-100 transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 font-medium text-slate-700">
                        {order.buyer?.name ||
                          order.buyer?.email ||
                          "N/A"}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700">
                        {order.seller?.name ||
                          order.seller?.email ||
                          "N/A"}
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-900">
                        {formatMoney(order.amount)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={order.paymentStatus} />
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}

                  {orders.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-sm text-slate-500"
                      >
                        No orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          Bechedaw Marketplace Â· Administration workspace.
        </footer>
      </div>
    </main>
  );
}
