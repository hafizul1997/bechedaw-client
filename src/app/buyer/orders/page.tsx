
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";
import { toast } from "sonner";
import { ShoppingBag, CheckCircle } from "lucide-react";

interface Order {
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

interface OrdersResponse {
  success: boolean;
  data: Order[];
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

export default function BuyerOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [reviewedOrderIds, setReviewedOrderIds] = useState<string[]>([]);
  const [reviewOrderId, setReviewOrderId] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmittingId, setReviewSubmittingId] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setError("");

      const response = await apiFetch<OrdersResponse>(
        "/api/orders/my-orders"
      );

      setOrders(Array.isArray(response.data) ? response.data : []);

      try {
        const reviewedResponse = await apiFetch<{
          success: boolean;
          data: string[];
        }>("/api/reviews/my-reviewed-orders");

        if (Array.isArray(reviewedResponse.data)) {
          setReviewedOrderIds(reviewedResponse.data);
        }
      } catch (reviewError) {
        console.warn("Could not load reviewed order IDs:", reviewError);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your orders."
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

    void fetchOrders();
  }, [isPending, session, router, fetchOrders]);

  async function handleOrderAction(
    orderId: string,
    action: "cancel" | "delivered"
  ) {
    const confirmation =
      action === "cancel"
        ? "Are you sure you want to cancel this unpaid order?"
        : "Confirm that you have received this order?";

    if (!window.confirm(confirmation)) return;

    try {
      setProcessingId(orderId);
      setActionError("");

      await apiFetch(`/api/orders/${orderId}/${action}`, {
        method: "PATCH",
      });

      toast.success(
        action === "cancel"
          ? "Order cancelled successfully."
          : "Order marked as delivered successfully.",
        { duration: 5000 }
      );

      await fetchOrders();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update this order."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleSubmitReview(orderId: string) {
    if (reviewComment.trim().length < 2) {
      setActionError("Please write at least 2 characters in your review.");
      return;
    }

    try {
      setReviewSubmittingId(orderId);
      setActionError("");

      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          orderId,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });

      toast.success("Review submitted successfully. Thank you!", {
        duration: 5000,
      });

      setReviewOrderId("");
      setReviewRating(5);
      setReviewComment("");
      await fetchOrders();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not submit your review."
      );
    } finally {
      setReviewSubmittingId("");
    }
  }
  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading your orders...
          </p>
        </div>
      </main>
    );
  }

  if (!session?.user) return null;

  const totalSpent = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + Number(order.amount || 0), 0);

  const deliveredCount = orders.filter(
    (order) => order.status === "delivered"
  ).length;

  const pendingCount = orders.filter(
    (order) => order.status === "pending"
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-6">
          <Link href="/" className="text-2xl font-bold text-slate-900">
            Bechedaw<span className="text-emerald-600">.</span>
          </Link>

          <Link
            href="/buyer/dashboard"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:py-12">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
            Buyer Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            My Orders
          </h1>

          <p className="mt-2 text-slate-600">
            Track your purchases and manage your orders.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-medium text-slate-500">
              Total Orders
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-medium text-slate-500">
              Total Amount Paid
            </p>
            <p className="mt-2 text-3xl font-bold text-indigo-600">
              BDT {formatPrice(totalSpent)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-medium text-slate-500">
              Delivered Orders
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {deliveredCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {pendingCount} pending orders
            </p>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {actionError}
          </div>
        )}

        {error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>
            <button
              onClick={() => {
                setLoading(true);
                void fetchOrders();
              }}
              className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-3xl">
              <ShoppingBag className="h-8 w-8 text-indigo-600" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No orders yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              You haven&apos;t purchased anything yet. Explore the marketplace
              to find something you love.
            </p>

            <Link
              href="/listings"
              className="mt-6 inline-flex rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Explore Listings
            </Link>
          </div>
        ) : (
          <section className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900">
                Order History
              </h2>
              <span className="text-sm text-slate-500">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            </div>

            <div className="space-y-5">
              {orders.map((order) => {
                const isProcessing = processingId === order._id;

                return (
                  <article
                    key={order._id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                          Order ID
                        </p>
                        <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                          {order._id}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-xs text-slate-400">Order Date</p>
                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-5 p-5 sm:flex-row">
                      <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-36">
                        {order.listingSnapshot?.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={order.listingSnapshot.image}
                            alt={order.listingSnapshot.title || "Ordered product"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm text-slate-400">
                            No image
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-slate-900">
                          {order.listingSnapshot?.title || "Marketplace item"}
                        </h3>

                        <p className="mt-2 text-lg font-bold text-indigo-600">
                          BDT {formatPrice(Number(order.amount || 0))}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <div>
                            <p className="mb-1 text-xs text-slate-400">
                              Order Status
                            </p>
                            <StatusBadge status={order.status} />
                          </div>

                          <div>
                            <p className="mb-1 text-xs text-slate-400">
                              Payment Status
                            </p>
                            <StatusBadge status={order.paymentStatus} />
                          </div>
                        </div>

                        {order.shippingDetails && (
                          <div className="mt-4 rounded-xl bg-slate-50 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Shipping Details
                            </p>
                            <p className="mt-2 text-sm font-medium text-slate-800">
                              {order.shippingDetails.recipientName}
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              {order.shippingDetails.address},{" "}
                              {order.shippingDetails.city}
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              {order.shippingDetails.phone}
                            </p>
                          </div>
                        )}

                        <div className="mt-5 flex flex-wrap gap-3">
                          {order.status === "pending" &&
                            order.paymentStatus === "pending" && (
                              <button
                                disabled={isProcessing}
                                onClick={() =>
                                  handleOrderAction(order._id, "cancel")
                                }
                                className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isProcessing ? "Processing..." : "Cancel Order"}
                              </button>
                            )}

                          {order.status === "shipped" &&
                            order.paymentStatus === "paid" && (
                              <button
                                disabled={isProcessing}
                                onClick={() =>
                                  handleOrderAction(order._id, "delivered")
                                }
                                className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isProcessing
                                  ? "Updating..."
                                  : "Mark as Delivered"}
                              </button>
                            )}

                          <Link
                            href={`/listings/${order.listingId}`}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            View Listing
                          </Link>
                        </div>

                        {order.status === "delivered" && (
                          <p className="mt-4 text-sm font-medium text-emerald-700">
                            <CheckCircle className="mr-1 inline h-4 w-4" /> Delivered successfully
                            {order.deliveredAt
                              ? ` on ${formatDate(order.deliveredAt)}`
                              : ""}
                          </p>
                        )}

                        {order.status === "delivered" &&
                          order.paymentStatus === "paid" && (
                            <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                              {reviewedOrderIds.includes(order._id) ? (
                                <p className="text-sm font-semibold text-emerald-700">
                                  Review submitted. Thank you for your feedback!
                                </p>
                              ) : reviewOrderId === order._id ? (
                                <div className="space-y-3">
                                  <p className="font-semibold text-slate-800">
                                    Review this purchase
                                  </p>
                                  <label className="block text-sm font-medium text-slate-700">
                                    Rating
                                    <select
                                      value={reviewRating}
                                      onChange={(event) => setReviewRating(Number(event.target.value))}
                                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                                    >
                                      <option value={5}>5 - Excellent</option>
                                      <option value={4}>4 - Very good</option>
                                      <option value={3}>3 - Good</option>
                                      <option value={2}>2 - Fair</option>
                                      <option value={1}>1 - Poor</option>
                                    </select>
                                  </label>
                                  <label className="block text-sm font-medium text-slate-700">
                                    Your review
                                    <textarea
                                      value={reviewComment}
                                      onChange={(event) => setReviewComment(event.target.value)}
                                      minLength={2}
                                      maxLength={1000}
                                      rows={3}
                                      placeholder="Share your experience with this product..."
                                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                                    />
                                  </label>
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      disabled={reviewSubmittingId === order._id}
                                      onClick={() => void handleSubmitReview(order._id)}
                                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                      {reviewSubmittingId === order._id ? "Submitting..." : "Submit Review"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setReviewOrderId("");
                                        setReviewComment("");
                                        setReviewRating(5);
                                      }}
                                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReviewOrderId(order._id);
                                    setActionError("");
                                  }}
                                  className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                                >
                                  Rate & Review
                                </button>
                              )}
                            </div>
                          )}
                        {order.status === "shipped" && (
                          <p className="mt-4 text-sm text-indigo-700">
                            Your order has been shipped. Mark it as delivered
                            after receiving it.
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}


