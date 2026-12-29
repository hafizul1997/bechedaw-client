"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";
import { toast } from "sonner";
import { Package, Clock3, ShoppingCart, Wallet, BadgeCheck, PackageCheck, CreditCard, CheckCircle2, Store, ChartNoAxesCombined, UserRound } from "lucide-react";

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

type SellerProfileResponse = {
  success: boolean;
  data: {
    name: string;
    image: string | null;
  };
};

export default function SellerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [sellerStatus, setSellerStatus] = useState("unknown");
  const [hasApplication, setHasApplication] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileName, setProfileName] = useState("");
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
        let currentStatus = user.sellerStatus || "none";

        try {
          const application = await apiFetch<ApplicationResponse>(
            "/api/sellers/application-status"
          );

          if (active && application.data?.status) {
            setHasApplication(true);
            currentStatus = application.data.status;
            setSellerStatus(currentStatus);
          }
        } catch {
          if (active) setHasApplication(false);
        }

        if (
          currentStatus === "approved" ||
          user.sellerStatus === "approved"
        ) {
          const response = await apiFetch<StatsResponse>(
            "/api/sellers/stats"
          );

          if (active) {
            setStats(response.data);
          }
        }
      } catch (err) {
        if (active) {
          const message =
            err instanceof Error
              ? err.message
              : "Could not load seller statistics.";

          setError(message);
          toast.error(message);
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

  useEffect(() => {
    if (isPending || !session?.user) return;

    const currentUser = session.user as typeof session.user & SellerUser;

    if (currentUser.role !== "seller") return;
    if (sellerStatus !== "approved") return;

    let active = true;

    async function loadSellerProfile() {
      try {
        const response = await apiFetch<SellerProfileResponse>(
          "/api/sellers/profile"
        );

        if (active) {
          setProfileImage(response.data?.image || null);
          setProfileName(response.data?.name || currentUser.name || "Seller");
        }
      } catch {
        if (active) {
          setProfileImage(null);
          setProfileName(currentUser.name || "Seller");
          toast.error("Could not load seller profile.");
        }
      }
    }

    void loadSellerProfile();

    const handleProfileUpdated = () => {
      void loadSellerProfile();
    };

    window.addEventListener("bechedaw:profile-updated", handleProfileUpdated);

    return () => {
      active = false;
      window.removeEventListener(
        "bechedaw:profile-updated",
        handleProfileUpdated
      );
    };
  }, [isPending, session, sellerStatus]);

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

  function formatPrice(amount: number) {
    return new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 2,
    }).format(amount || 0);
  }

  if (isPending || !session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <span className="text-sm font-medium text-slate-600">
            Loading seller dashboard...
          </span>
        </div>
      </main>
    );
  }

  const user = session.user as typeof session.user & SellerUser;
  const isApproved = sellerStatus === "approved";

  const statusStyles: Record<string, string> = {
    approved: "bg-emerald-100 text-emerald-800",
    pending: "bg-amber-100 text-amber-800",
    rejected: "bg-red-100 text-red-800",
    none: "bg-slate-100 text-slate-700",
    unknown: "bg-slate-100 text-slate-700",
  };

  const statCards = stats
    ? [
        {
          label: "Total Listings",
          value: stats.listings.totalListings,
          detail: "All your products",
          tone: "indigo",
          icon: Package,
        },
        {
          label: "Pending Listings",
          value: stats.listings.pending,
          detail: "Waiting for review",
          tone: "amber",
          icon: Clock3,
        },
        {
          label: "Total Orders",
          value: stats.orders.totalOrders,
          detail: "Customer orders",
          tone: "blue",
          icon: ShoppingCart,
        },
        {
          label: "Paid Revenue",
          value: `${formatPrice(stats.orders.totalRevenue)} BDT`,
          detail: "Total paid revenue",
          tone: "emerald",
          icon: Wallet,
        },
        {
          label: "Approved Listings",
          value: stats.listings.approved,
          detail: "Active approved products",
          tone: "emerald",
          icon: BadgeCheck,
        },
        {
          label: "Sold Listings",
          value: stats.listings.sold,
          detail: "Products sold",
          tone: "indigo",
          icon: PackageCheck,
        },
        {
          label: "Paid Orders",
          value: stats.orders.paidOrders,
          detail: "Successfully paid",
          tone: "emerald",
          icon: Wallet,
        },
        {
          label: "Completed Orders",
          value: stats.orders.completedOrders,
          detail: "Successfully completed",
          tone: "blue",
          icon: CheckCircle2,
        },
      ]
    : [];

  const toneStyles: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-700",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    emerald: "bg-emerald-50 text-emerald-700",
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-2xl font-extrabold tracking-tight text-slate-900"
          >
            Bechedaw<span className="text-indigo-600">.</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/seller/profile"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700 sm:inline-flex"
            >
              My Profile
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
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
                SELLER DASHBOARD
              </span>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Welcome back, {user.name?.trim().split(/\s+/)[0] || "Seller"}!
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
                Manage your products, monitor customer orders and grow your
                business with Bechedaw Marketplace.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                {isApproved && (
                  <>
                    <Link
                      href="/seller/listings/create"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-50"
                    >
                      Create Listing
                      <span>→</span>
                    </Link>

                    <Link
                      href="/seller/sales"
                      className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                    >
                      View Sales
                    </Link>
                  </>
                )}

                {!isApproved && !hasApplication && (
                  <Link
                    href="/seller/apply"
                    className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                  >
                    Apply to Become a Seller →
                  </Link>
                )}
              </div>
            </div>

            <div className="hidden h-36 w-36 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/10 text-6xl font-bold text-white/90 lg:flex">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={`${profileName || "Seller"} profile`}
                  width={144}
                  height={144}
                  className="h-full w-full object-cover"
                />
              ) : (
                (profileName || user.name || "S").trim().charAt(0).toUpperCase()
              )}
            </div>
          </div>
        </section>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
                Seller account
              </p>
              <h2 className="mt-2 text-lg font-bold text-slate-900">
                Application status
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your current seller account approval status.
              </p>
            </div>

            <span
              className={`inline-flex w-fit items-center rounded-full px-4 py-2 text-sm font-bold capitalize ${
                statusStyles[sellerStatus] || statusStyles.unknown
              }`}
            >
              {sellerStatus}
            </span>
          </div>

          {!isApproved ? (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-5">
              <h3 className="font-bold text-amber-950">
                {sellerStatus === "rejected"
                  ? "Seller application rejected"
                  : "Your seller application is not approved yet"}
              </h3>

              <p className="mt-2 text-sm leading-6 text-amber-900">
                {sellerStatus === "rejected"
                  ? "Your application was rejected. Please contact the administrator for further information."
                  : "Your seller application is waiting for admin approval. Seller features will become available after approval."}
              </p>

              {!hasApplication && (
                <Link
                  href="/seller/apply"
                  className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
                >
                  Complete Seller Application →
                </Link>
              )}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <h3 className="font-bold text-emerald-900">
                Your seller account is approved!
              </h3>
              <p className="mt-2 text-sm leading-6 text-emerald-800">
                You can now create and manage listings and handle customer
                sales.
              </p>
            </div>
          )}
        </section>

        {isApproved && (
          <section className="mt-10">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
                  Business performance
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                  Business Overview
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Your actual marketplace activity and sales statistics.
                </p>
              </div>

              {statsLoading && (
                <span className="text-sm font-medium text-slate-500">
                  Loading statistics...
                </span>
              )}
            </div>

            {error && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {stats && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((item) => (
                  <div
                    key={item.label}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          {item.label}
                        </p>
                        <p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-slate-900">
                          {item.value}
                        </p>
                      </div>

                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${toneStyles[item.tone]}`}
                      >
                        <item.icon size={21} strokeWidth={1.9} />
                      </span>
                    </div>

                    <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {!stats && !statsLoading && !error && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                <p className="font-semibold text-slate-700">
                  No statistics available yet.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Your business statistics will appear here when available.
                </p>
              </div>
            )}
          </section>
        )}

        <section className="mt-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
              Manage your business
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Seller workspace
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Quick access to your seller tools and account.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-700">
                <Package size={24} strokeWidth={1.8} />
              </span>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                My Listings
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create, view and manage your products in the marketplace.
              </p>

              {isApproved ? (
                <Link
                  href="/seller/listings"
                  className="mt-5 inline-flex text-sm font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Manage Listings →
                </Link>
              ) : (
                <p className="mt-5 text-xs font-medium text-amber-700">
                  Available after seller approval
                </p>
              )}
            </div>

            <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-700">
                <ChartNoAxesCombined size={24} strokeWidth={1.8} />
              </span>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                My Sales
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                View customer orders, payment status and shipments.
              </p>

              {isApproved ? (
                <Link
                  href="/seller/sales"
                  className="mt-5 inline-flex text-sm font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Manage Sales →
                </Link>
              ) : (
                <p className="mt-5 text-xs font-medium text-amber-700">
                  Available after seller approval
                </p>
              )}
            </div>

            <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-700">
                <UserRound size={24} strokeWidth={1.8} />
              </span>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Seller Profile
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Manage your seller account information and profile photo.
              </p>

              <Link
                href="/seller/profile"
                className="mt-5 inline-flex text-sm font-bold text-indigo-600 hover:text-indigo-800"
              >
                Manage Profile →
              </Link>
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          Bechedaw Marketplace · Your business, all in one place.
        </footer>
      </div>
    </main>
  );
}