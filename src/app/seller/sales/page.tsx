"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";

interface Sale {
  _id: string;
  listingId: string;
  listingSnapshot?: {
    title?: string;
    image?: string | null;
    price?: number;
  };
  shippingDetails?: {
    recipientName?: string;
    phone?: string;
    address?: string;
    city?: string;
    postalCode?: string;
  };
  amount: number;
  paymentStatus: string;
  status: string;
  createdAt: string;
  shippedAt?: string;
  deliveredAt?: string;
}

interface SellerReview {
  _id: string;
  orderId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface SellerReviewsResponse {
  success: boolean;
  data: SellerReview[];
}
interface SalesResponse {
  success: boolean;
  data: Sale[];
  message?: string;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(amount);
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();

  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-blue-100 text-blue-800",
    shipped: "bg-indigo-100 text-indigo-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
    refunded: "bg-slate-200 text-slate-700",
    paid: "bg-emerald-100 text-emerald-800",
    failed: "bg-red-100 text-red-800",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[normalized] || "bg-slate-100 text-slate-700"
      }`}
    >
      {normalized}
    </span>
  );
}

export default function SellerSalesPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [sales, setSales] = useState<Sale[]>([]);
  const [sellerReviews, setSellerReviews] = useState<SellerReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [processingId, setProcessingId] = useState("");

  const fetchSales = useCallback(async () => {
    try {
      setError("");

      const [response, reviewResponse] = await Promise.all([
        apiFetch<SalesResponse>("/api/orders/my-sales"),
        apiFetch<SellerReviewsResponse>("/api/reviews/my-seller-reviews"),
      ]);

      setSales(Array.isArray(response.data) ? response.data : []);
      setSellerReviews(
        Array.isArray(reviewResponse.data) ? reviewResponse.data : []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load sales."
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

    void fetchSales();
  }, [isPending, session, router, fetchSales]);

  async function handleShip(orderId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to mark this order as shipped?"
    );

    if (!confirmed) return;

    setProcessingId(orderId);
    setActionError("");

    try {
      await apiFetch(`/api/orders/${orderId}/ship`, {
        method: "PATCH",
      });

      await fetchSales();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not ship this order."
      );
    } finally {
      setProcessingId("");
    }
  }

  const paidSales = sales.filter(
    (sale) => sale.paymentStatus === "paid"
  );

  const totalRevenue = paidSales.reduce(
    (total, sale) => total + Number(sale.amount || 0),
    0
  );

  const readyToShip = sales.filter(
    (sale) =>
      sale.paymentStatus === "paid" && sale.status === "confirmed"
  ).length;

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading seller sales...</p>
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

          <Link
            href="/seller/dashboard"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Seller Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <Link
          href="/seller/dashboard"
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          ← Back to dashboard
        </Link>

        <div className="mt-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
            Seller account
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            My Sales
          </h1>
          <p className="mt-2 text-slate-600">
            View customer orders, payment status and shipment details.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={() => {
                setLoading(true);
                void fetchSales();
              }}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {actionError && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {actionError}
          </div>
        )}

        {!error && (
          <>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-sm text-slate-500">Total orders</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {sales.length}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-sm text-slate-500">Paid revenue</p>
                <p className="mt-2 text-3xl font-bold text-emerald-700">
                  {formatPrice(totalRevenue)} BDT
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-sm text-slate-500">Ready to ship</p>
                <p className="mt-2 text-3xl font-bold text-indigo-700">
                  {readyToShip}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-900">
                  Customer Orders
                </h2>

                <button
                  onClick={() => {
                    setLoading(true);
                    void fetchSales();
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Refresh
                </button>
              </div>

              {sales.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
                  <h3 className="text-lg font-semibold text-slate-900">
                    No sales yet
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Customer orders will appear here after someone purchases
                    your products.
                  </p>
                  <Link
                    href="/seller/listings"
                    className="mt-5 inline-block rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Manage Listings
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {sales.map((sale) => {
                    const canShip =
                      sale.paymentStatus === "paid" &&
                      sale.status === "confirmed";

                    const isProcessing = processingId === sale._id;

                    return (
                      <article
                        key={sale._id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                      >
                        <div className="flex flex-col gap-5 sm:flex-row">
                          <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-36">
                            {sale.listingSnapshot?.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={sale.listingSnapshot.image}
                                alt={
                                  sale.listingSnapshot.title || "Sold product"
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                No image
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row">
                              <div>
                                <h3 className="text-lg font-bold text-slate-900">
                                  {sale.listingSnapshot?.title ||
                                    "Marketplace item"}
                                </h3>
                                <p className="mt-1 break-all text-xs text-slate-500">
                                  Order ID: {sale._id}
                                </p>
                                <p className="mt-2 text-sm text-slate-500">
                                  Ordered: {formatDate(sale.createdAt)}
                                </p>
                              </div>

                              <p className="text-xl font-bold text-emerald-700">
                                {formatPrice(Number(sale.amount || 0))} BDT
                              </p>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-4">
                              <div>
                                <p className="mb-1 text-xs text-slate-500">
                                  Order status
                                </p>
                                <StatusBadge status={sale.status} />
                              </div>

                              <div>
                                <p className="mb-1 text-xs text-slate-500">
                                  Payment status
                                </p>
                                <StatusBadge status={sale.paymentStatus} />
                              </div>
                            </div>

                            {sale.shippingDetails && (
                              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                  Customer shipping details
                                </p>
                                <p className="mt-2 text-sm font-semibold text-slate-800">
                                  {sale.shippingDetails.recipientName || "N/A"}
                                </p>
                                <p className="mt-1 text-sm text-slate-600">
                                  {sale.shippingDetails.address},{" "}
                                  {sale.shippingDetails.city}
                                  {sale.shippingDetails.postalCode
                                    ? `, ${sale.shippingDetails.postalCode}`
                                    : ""}
                                </p>
                                <p className="mt-1 text-sm text-slate-600">
                                  Phone: {sale.shippingDetails.phone || "N/A"}
                                </p>
                              </div>
                            )}

                            {(() => {
                              const review = sellerReviews.find(
                                (item) => item.orderId === sale._id
                              );

                              return (
                                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                                    Customer Review
                                  </p>

                                  {review ? (
                                    <>
                                      <p className="mt-2 text-lg font-bold text-amber-600">
                                        {"★".repeat(review.rating)}
                                        {"☆".repeat(5 - review.rating)}
                                        <span className="ml-2 text-sm text-slate-600">
                                          {review.rating}/5
                                        </span>
                                      </p>
                                      <p className="mt-2 text-sm leading-6 text-slate-700">
                                        {review.comment}
                                      </p>
                                      <p className="mt-2 text-xs text-slate-500">
                                        Reviewed: {formatDate(review.createdAt)}
                                      </p>
                                    </>
                                  ) : (
                                    <p className="mt-2 text-sm text-slate-600">
                                      No review yet.
                                    </p>
                                  )}
                                </div>
                              );
                            })()}
                            <div className="mt-5 flex flex-wrap items-center gap-3">
                              {canShip && (
                                <button
                                  disabled={isProcessing}
                                  onClick={() => handleShip(sale._id)}
                                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {isProcessing
                                    ? "Processing..."
                                    : "Mark as Shipped"}
                                </button>
                              )}

                              {sale.status === "shipped" && (
                                <p className="text-sm font-medium text-indigo-700">
                                  Order shipped
                                  {sale.shippedAt
                                    ? ` on ${formatDate(sale.shippedAt)}`
                                    : ""}
                                </p>
                              )}

                              {sale.status === "delivered" && (
                                <p className="text-sm font-medium text-emerald-700">
                                  Delivered
                                  {sale.deliveredAt
                                    ? ` on ${formatDate(sale.deliveredAt)}`
                                    : ""}
                                </p>
                              )}

                              {sale.paymentStatus !== "paid" && (
                                <p className="text-sm text-amber-700">
                                  Shipping is available after payment confirmation.
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

