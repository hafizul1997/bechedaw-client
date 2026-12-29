"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";
import { toast } from "sonner";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [headerProfile, setHeaderProfile] = useState<{ name: string; image: string | null } | null>(null);

  const router = useRouter();
  const { data: session, isPending } = useSession();

 type HeaderUser = {
  role?: string;
  accountType?: string;
  sellerStatus?: string;
  name?: string;
  email?: string;
  image?: string | null;
};

const user = session?.user;
const userInfo = user as HeaderUser | undefined;

  const isLoggedIn = Boolean(user);
  const isAdmin = userInfo?.role === "admin" || userInfo?.accountType === "admin";
  const isBuyer =
    userInfo?.accountType === "buyer" ||
    userInfo?.role === "user";

  const isSeller =
    userInfo?.accountType === "seller" ||
    userInfo?.role === "seller";

  const profileEndpoint = isAdmin
    ? "/api/admin/profile"
    : isSeller && userInfo?.sellerStatus === "approved"
      ? "/api/sellers/profile"
      : isBuyer
        ? "/api/buyers/profile"
        : null;

  useEffect(() => {
    if (isPending || !isLoggedIn || !profileEndpoint) {
      setHeaderProfile(null);
      return;
    }

    let active = true;
    setHeaderProfile(null);

    const endpoint = profileEndpoint;
    async function loadHeaderProfile() {
      try {
        const response = await apiFetch<{
          success: boolean;
          data: { name: string; image: string | null };
        }>(endpoint);

        if (active) {
          setHeaderProfile({
            name: response.data.name || "",
            image: response.data.image || null,
          });
        }
      } catch (error) {
        console.error("Header profile load failed:", error);
      }
    }

    window.addEventListener("bechedaw:profile-updated", loadHeaderProfile);

    void loadHeaderProfile();

    return () => {
      active = false;
      window.removeEventListener("bechedaw:profile-updated", loadHeaderProfile);
    };
  }, [isPending, isLoggedIn, profileEndpoint]);

  const profileName =
    headerProfile?.name ||
    userInfo?.name ||
    userInfo?.email?.split("@")[0] ||
    "Profile";

  const profileImage = headerProfile?.image || userInfo?.image || null;
  const avatarInitial = profileName.trim().charAt(0).toUpperCase() || "U";

  const profileContent = (
    <>
      {profileImage ? (
        <Image
          src={profileImage}
          alt="Profile"
          width={36}
          height={36}
          unoptimized
          className="h-9 w-9 rounded-full border border-slate-200 object-cover"
        />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
          {avatarInitial}
        </span>
      )}
      <span className="max-w-28 truncate">{profileName}</span>
    </>
  );

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await signOut();
      closeMenu();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          onClick={closeMenu}
          className="shrink-0 text-2xl font-black tracking-tight text-indigo-600"
        >
          Bechedaw<span className="text-orange-500">.</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
          <Link href="/">Home</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/#products">Products</Link>
          <Link href="/listings">Marketplace</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {!isPending && (
            isLoggedIn ? (
              <>
                {(isAdmin || isBuyer || isSeller) && (
                  <Link
                    href={isAdmin ? "/admin/profile" : isSeller ? "/seller/profile" : "/buyer/profile"}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >{profileContent}</Link>
                )}

                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Sign up
                </Link>
              </>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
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
            <Link
              href="/"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100"
            >
              Home
            </Link>

            <Link
              href="/categories"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100"
            >
              Categories
            </Link>

            <Link
              href="/#products"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100"
            >
              Products
            </Link>

            <Link
              href="/about"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100"
            >
              About
            </Link>

            <Link
              href="/contact"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100"
            >
              Contact
            </Link>

            <Link
              href="/listings"
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-slate-100"
            >
              Marketplace
            </Link>

            {!isPending && (
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {isLoggedIn ? (
                  <>
                    {(isAdmin || isBuyer || isSeller) && (
                      <Link
                        href={isAdmin ? "/admin/profile" : isSeller ? "/seller/profile" : "/buyer/profile"}
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold"
                      >{profileContent}</Link>
                    )}

                    <Link
                      href="/dashboard"
                      onClick={closeMenu}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold"
                    >
                      Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="rounded-xl bg-red-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold"
                    >
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={closeMenu}
                      className="rounded-xl bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white"
                    >
                      Sign up
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
