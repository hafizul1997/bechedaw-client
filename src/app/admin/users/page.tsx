"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";
import { toast } from "sonner";
import {
  ArrowLeft,
  Ban,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  Shield,
  Users,
} from "lucide-react";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  accountType: string;
  sellerStatus: string;
  banned: boolean;
  banReason: string | null;
  banExpires: string | null;
  createdAt: string;
};

type UsersResponse = {
  success: boolean;
  data: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const PAGE_SIZE = 20;

function formatDate(value?: string | null) {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString();
}

function Status({ user }: { user: AdminUser }) {
  if (user.banned) {
    return (
      <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
        Banned
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
      Active
    </span>
  );
}

export default function AdminUsersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (search) params.set("search", search);

      const result = await apiFetch<UsersResponse>(
        `/api/admin/users?${params.toString()}`
      );

      setUsers(result.data || []);
      setTotal(result.pagination.total);
      setTotalPages(result.pagination.totalPages);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    async function verifyAdmin() {
      try {
        await apiFetch("/api/admin/me");
        await loadUsers();
      } catch {
        router.replace("/dashboard");
      }
    }

    void verifyAdmin();
  }, [session, isPending, router, loadUsers]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function banUser(user: AdminUser) {
    const confirmed = window.confirm(
      `Ban ${user.name} (${user.email})? Their active sessions will be revoked.`
    );

    if (!confirmed) return;

    const reason = window.prompt(
      "Enter the reason for this ban (at least 3 characters):"
    );

    if (reason === null) return;

    if (reason.trim().length < 3) {
      toast.error("Please enter a reason with at least 3 characters.");
      return;
    }

    const durationChoice = window.prompt(
      "Ban duration in days. Enter 0 for permanent ban:",
      "0"
    );

    if (durationChoice === null) return;

    const days = Number(durationChoice);

    if (
      !Number.isInteger(days) ||
      days < 0 ||
      days > 365
    ) {
      toast.error("Enter a whole number between 0 and 365.");
      return;
    }

    setActionId(user.id);

    try {
      await apiFetch("/api/admin/users/ban", {
        method: "POST",
        body: JSON.stringify({
          userId: user.id,
          reason: reason.trim(),
          ...(days > 0 ? { durationSeconds: days * 86400 } : {}),
        }),
      });

      toast.success(`${user.email} has been banned.`);
      await loadUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Ban failed.");
    } finally {
      setActionId("");
    }
  }

  async function unbanUser(user: AdminUser) {
    const confirmed = window.confirm(
      `Remove the ban from ${user.email}?`
    );

    if (!confirmed) return;

    setActionId(user.id);

    try {
      await apiFetch("/api/admin/users/unban", {
        method: "POST",
        body: JSON.stringify({ userId: user.id }),
      });

      toast.success(`${user.email} has been unbanned.`);
      await loadUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unban failed.");
    } finally {
      setActionId("");
    }
  }

  if (isPending || loading && !users.length && !session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <span className="text-sm font-medium text-slate-600">
            Loading user management...
          </span>
        </div>
      </main>
    );
  }

  if (!session?.user) return null;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/admin/dashboard" className="text-xl font-extrabold">
            Bechedaw<span className="text-indigo-600">.</span>
          </Link>

          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-indigo-700 px-6 py-8 text-white shadow-lg sm:px-9">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold">
                <Shield size={14} />
                ADMINISTRATION
              </span>
              <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
                User Management
              </h1>
              <p className="mt-2 text-sm leading-6 text-indigo-100">
                Search marketplace accounts and manage account access.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-4">
              <Users size={25} />
              <div>
                <p className="text-xs text-indigo-100">Total accounts</p>
                <p className="text-2xl font-extrabold">
                  {total.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">Marketplace users</h2>
              <p className="mt-1 text-sm text-slate-500">
                Search by email. Results are loaded from the backend.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadUsers()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          <form
            onSubmit={handleSearch}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search user email..."
                maxLength={100}
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Search
            </button>
          </form>
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <Users className="mx-auto text-slate-300" size={34} />
              <p className="mt-3 font-semibold text-slate-700">
                No users found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try another email search.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">User</th>
                    <th className="px-5 py-4 font-bold">Role</th>
                    <th className="px-5 py-4 font-bold">Seller status</th>
                    <th className="px-5 py-4 font-bold">Joined</th>
                    <th className="px-5 py-4 font-bold">Account</th>
                    <th className="px-5 py-4 font-bold">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-t border-slate-100 hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {user.name || "Unnamed user"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {user.email}
                        </p>
                        {user.banned && user.banReason && (
                          <p className="mt-1 max-w-xs text-xs text-red-600">
                            Reason: {user.banReason}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold capitalize text-slate-700">
                          {user.role || user.accountType}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="capitalize">
                          {user.sellerStatus || "none"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <Status user={user} />
                        {user.banned && user.banExpires && (
                          <p className="mt-1 text-xs text-slate-500">
                            Until {formatDate(user.banExpires)}
                          </p>
                        )}
                        {user.banned && !user.banExpires && (
                          <p className="mt-1 text-xs text-red-600">
                            Permanent
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {user.role === "admin" ? (
                          <span className="text-xs font-semibold text-slate-400">
                            Protected
                          </span>
                        ) : user.banned ? (
                          <button
                            type="button"
                            disabled={actionId === user.id}
                            onClick={() => void unbanUser(user)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            <CheckCircle size={14} />
                            {actionId === user.id ? "Please wait..." : "Unban"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={actionId === user.id}
                            onClick={() => void banUser(user)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            <Ban size={14} />
                            {actionId === user.id ? "Please wait..." : "Ban user"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">
            Showing {users.length ? (page - 1) * PAGE_SIZE + 1 : 0}
            {" - "}
            {Math.min(page * PAGE_SIZE, total)} of {total} users
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="px-2 text-sm font-semibold text-slate-600">
              {page} / {Math.max(1, totalPages)}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}