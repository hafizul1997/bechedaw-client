"use client";

import Link from "next/link";
import { useSession, signOut } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api/api-fetch";
import { toast } from "sonner";
import { ShoppingBag, Package, UserRound, ArrowRight, Sparkles, ClipboardList, House } from "lucide-react";

const quickLinks = [
  {
    title: "Browse Products",
    description: "Discover products and find something you love.",
    href: "/listings",
    icon: ShoppingBag,
    label: "Explore marketplace",
  },
  {
    title: "My Orders",
    description: "Track your purchases and check order updates.",
    href: "/buyer/orders",
    icon: Package,
    label: "View your orders",
  },
  {
    title: "My Profile",
    description: "Manage your personal information and profile photo.",
    href: "/buyer/profile",
    icon: UserRound,
    label: "Manage account",
  },
];

type BuyerProfileResponse = {
  success: boolean;
  data: {
    name: string;
    image: string | null;
  };
};

export default function BuyerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileName, setProfileName] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session?.user) return;

    const userName = session.user.name || "Buyer";
    let active = true;

    async function loadBuyerProfile() {
      try {
        const response = await apiFetch<BuyerProfileResponse>(
          "/api/buyers/profile"
        );

        if (active) {
          setProfileImage(response.data?.image || null);
          setProfileName(response.data?.name || userName);
        }
      } catch (err) {
        if (active) {
          setProfileImage(null);
          setProfileName(userName);
          toast.error(
            err instanceof Error
              ? err.message
              : "Could not load buyer profile."
          );
        }
      }
    }

    void loadBuyerProfile();

    const handleProfileUpdated = () => {
      void loadBuyerProfile();
    };

    window.addEventListener("bechedaw:profile-updated", handleProfileUpdated);

    return () => {
      active = false;
      window.removeEventListener(
        "bechedaw:profile-updated",
        handleProfileUpdated
      );
    };
  }, [isPending, session]);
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

  if (isPending || !session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <span className="text-sm font-medium text-slate-600">
            Loading your dashboard...
          </span>
        </div>
      </main>
    );
  }

  const firstName = session.user.name?.trim().split(/\s+/)[0] || "there";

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
              href="/listings"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700 sm:inline-flex"
            >
              Browse marketplace
            </Link>

            <Link
              href="/buyer/profile"
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={`${profileName || "Buyer"} profile`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  firstName.charAt(0).toUpperCase()
                )}
              </span>
              <span className="hidden sm:inline">My Profile</span>
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-4"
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

          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-indigo-50">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                BUYER DASHBOARD
              </span>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Welcome back, {firstName}!
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
                Your marketplace journey starts here. Discover great products,
                keep track of your orders and manage your account in one place.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/listings"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-50"
                >
                  Explore Products
                  <ArrowRight size={17} />
                </Link>

                <Link
                  href="/buyer/orders"
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  View My Orders
                </Link>
              </div>
            </div>

            <div className="hidden h-40 w-40 items-center justify-center overflow-hidden rounded-full bg-white/10 text-7xl text-white shadow-xl lg:flex">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={`${profileName || "Buyer"} profile`}
                  className="h-full w-full object-cover"
                />
              ) : (
                firstName.charAt(0).toUpperCase()
              )}
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
                Your account
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Everything you need
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Access your marketplace activities quickly.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 transition group-hover:bg-indigo-100">
                    <item.icon size={23} strokeWidth={1.8} />
                  </span>
                  <span className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600"><ArrowRight size={19} /></span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>

                <p className="mt-5 text-sm font-bold text-indigo-600">
                  {item.label}
                  <ArrowRight className="ml-1 inline" size={16} />
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-700">
                <Sparkles size={23} strokeWidth={1.8} />
              </span>
              <div>
                <h2 className="font-bold text-slate-900">
                  Discover something new
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Explore the latest marketplace listings.
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              Browse available products, compare your options and find items
              that match your needs. Your next great find could be just a click
              away.
            </p>

            <Link
              href="/listings"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Start Shopping
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
              Account shortcuts
            </p>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              Manage your account
            </h2>

            <div className="mt-5 space-y-2">
              <Link
                href="/buyer/orders"
                className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
              >
                <span className="flex items-center gap-3"><ClipboardList size={18} />Order history</span>
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/buyer/profile"
                className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
              >
                <span className="flex items-center gap-3"><UserRound size={18} />Personal information</span>
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/"
                className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
              >
                <span className="flex items-center gap-3"><House size={18} />Back to homepage</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          Bechedaw Marketplace | Your marketplace, all in one place.
        </footer>
      </div>
    </main>
  );
}
