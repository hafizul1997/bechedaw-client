
"use client";

import {
  Suspense,
  use,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import Skeleton from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: string;
  location: string;
  views?: number;
  status?: string;
  createdAt?: string;
}

interface ListingReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ListingReviewData {
  reviews: ListingReview[];
  averageRating: number;
  totalReviews: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface ShippingDetails {
  recipientName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

interface SessionUser {
  role?: string;
  accountType?: string;
}

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(price);

function ProductDetailsContent({
  params,
}: ProductDetailsPageProps) {
  const { id: listingId } = use(params);

  const router = useRouter();

  const { data: session, isPending: sessionPending } = useSession();

  const [listing, setListing] = useState<Listing | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loadedListingId, setLoadedListingId] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [purchaseError, setPurchaseError] = useState("");

  const [reviews, setReviews] = useState<ListingReviewData | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewReload, setReviewReload] = useState(0);

  const [shipping, setShipping] = useState<ShippingDetails>({
    recipientName: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const loading = loadedListingId !== listingId;

  useEffect(() => {
    if (!API_URL || !listingId) return;

    const controller = new AbortController();

    async function loadListing() {
      try {
        const response = await fetch(
          `${API_URL}/api/listings/${listingId}`,
          {
            signal: controller.signal,
          }
        );

        const result: ApiResponse<Listing> = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Product not found or unavailable."
          );
        }

        setListing(result.data);
        setSelectedImage(0);
        setError("");
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setListing(null);

        setError(
          err instanceof Error
            ? err.message
            : "Could not load product details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadedListingId(listingId);
        }
      }
    }

    loadListing();

    return () => controller.abort();
  }, [listingId]);

  useEffect(() => {
    if (!listingId) return;

    const controller = new AbortController();

    async function loadReviews() {
      setReviewsLoading(true);
      setReviewsError("");

      if (!API_URL) {
        setReviewsError("API URL is not configured.");
        setReviewsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/reviews/listing/${encodeURIComponent(listingId)}?page=${reviewPage}&limit=10`,
          { signal: controller.signal }
        );

        const result: ApiResponse<ListingReviewData> =
          await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Could not load customer reviews."
          );
        }

        setReviews(result.data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setReviewsError(
          err instanceof Error
            ? err.message
            : "Could not load customer reviews."
        );
      } finally {
        if (!controller.signal.aborted) {
          setReviewsLoading(false);
        }
      }
    }

    loadReviews();

    return () => controller.abort();
  }, [listingId, reviewPage, reviewReload]);

  function updateShipping(
    field: keyof ShippingDetails,
    value: string
  ) {
    setShipping((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handlePurchase(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setPurchaseError("");

    if (!listing || listing.status !== "approved") {
      setPurchaseError(
        "This product is no longer available for purchase."
      );
      return;
    }

    if (!session?.user) {
      router.push(
        `/login?returnTo=${encodeURIComponent(`/listings/${listingId}`)}`
      );
      return;
    }

    const user = session.user as SessionUser;
    const role = user.role || user.accountType;

    if (role === "seller" || role === "admin") {
      setPurchaseError(
        "Seller and admin accounts cannot purchase products."
      );
      return;
    }

    setSubmitting(true);

    let createdOrderId = "";

    try {
      const orderResult = await apiFetch<
        ApiResponse<{ _id: string }>
      >("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          listingId: listing._id,
          shippingDetails: {
            recipientName: shipping.recipientName.trim(),
            phone: shipping.phone.trim(),
            address: shipping.address.trim(),
            city: shipping.city.trim(),
            ...(shipping.postalCode.trim()
              ? {
                  postalCode: shipping.postalCode.trim(),
                }
              : {}),
          },
        }),
      });

      if (!orderResult.success || !orderResult.data?._id) {
        throw new Error(
          orderResult.message || "Could not create your order."
        );
      }

      createdOrderId = orderResult.data._id;

      const checkoutResult = await apiFetch<
        ApiResponse<{
          sessionId: string;
          checkoutUrl: string;
        }>
      >(`/api/payments/checkout/${createdOrderId}`, {
        method: "POST",
      });

      if (
        !checkoutResult.success ||
        !checkoutResult.data?.checkoutUrl
      ) {
        throw new Error(
          checkoutResult.message ||
            "Could not start Stripe checkout."
        );
      }

      window.location.assign(checkoutResult.data.checkoutUrl);
    } catch (err) {
      if (createdOrderId) {
        try {
          await apiFetch(`/api/orders/${createdOrderId}/cancel`, {
            method: "PATCH",
          });
        } catch {
          // The order may require manual review if cancellation fails.
        }
      }

      setPurchaseError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

      setSubmitting(false);
    }
  }

  const user = session?.user as SessionUser | undefined;

  const isSellerOrAdmin =
    user?.role === "seller" ||
    user?.role === "admin" ||
    user?.accountType === "seller";

  if (!API_URL) {
    return (
      <>
        <Header />

        <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-16 sm:px-6">
          <EmptyState
            title="Configuration error"
            description="API URL is not configured. Please try again later."
            action={
              <Link
                href="/listings"
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Browse products
              </Link>
            }
          />
        </main>

        <Footer />
      </>
    );
  }

  if (loading) {
    return (
      <>
        <Header />

        <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <Skeleton className="h-105 rounded-2xl" />

            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  if (error || !listing) {
    return (
      <>
        <Header />

        <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-16 sm:px-6">
          <EmptyState
            title="Product unavailable"
            description={
              error || "This product could not be found."
            }
            action={
              <Link
                href="/listings"
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Browse products
              </Link>
            }
          />
        </main>

        <Footer />
      </>
    );
  }

  const images = listing.images || [];
  const activeImage = images[selectedImage];
  const isSold = listing.status === "sold";

  return (
    <>
      <Header />

      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
          <nav className="mb-6 text-sm text-slate-500">
            <Link href="/" className="hover:text-indigo-600">
              Home
            </Link>

            <span className="mx-2">/</span>

            <Link
              href="/listings"
              className="hover:text-indigo-600"
            >
              Products
            </Link>

            <span className="mx-2">/</span>

            <span className="text-slate-800">Details</span>
          </nav>

          <div className="grid items-start gap-8 lg:grid-cols-5">
            <section className="min-w-0 lg:col-span-3">
              <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {activeImage ? (
                  <Image
                    src={activeImage}
                    alt={listing.title}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-contain"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    No product image available
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View product image ${index + 1}`}
                      aria-pressed={selectedImage === index}
                      className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-white ${
                        selectedImage === index
                          ? "border-indigo-600"
                          : "border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${listing.title} ${index + 1}`}
                        fill
                        unoptimized
                        sizes="120px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                <h2 className="text-xl font-bold text-slate-900">
                  Product description
                </h2>

                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                  {listing.description}
                </p>
              </section>
              <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Customer reviews</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Feedback from customers who purchased this product.
                    </p>
                  </div>

                  {reviews && reviews.totalReviews > 0 && (
                    <div className="text-right">
                      <p className="text-2xl font-bold text-slate-900">
                        {reviews.averageRating.toFixed(1)}
                        <span className="ml-1 text-amber-500">★</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {reviews.totalReviews} {reviews.totalReviews === 1 ? "review" : "reviews"}
                      </p>
                    </div>
                  )}
                </div>

                {reviewsLoading ? (
                  <p className="mt-6 text-sm text-slate-500">Loading customer reviews...</p>
                ) : reviewsError ? (
                  <div className="mt-6 rounded-xl bg-red-50 p-4">
                    <p className="text-sm text-red-700">{reviewsError}</p>
                    <button
                      type="button"
                      onClick={() => setReviewReload((value) => value + 1)}
                      className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                      Retry
                    </button>
                  </div>
                ) : !reviews || reviews.totalReviews === 0 ? (
                  <div className="mt-6 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
                    <p className="font-semibold text-slate-700">No reviews yet</p>
                    <p className="mt-1 text-sm text-slate-500">
                      Be the first customer to share feedback about this product.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mt-6 divide-y divide-slate-100">
                      {reviews.reviews.map((review) => (
                        <article key={review._id} className="py-5 first:pt-0 last:pb-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div
                              className="flex items-center gap-1 text-lg text-amber-500"
                              aria-label={`${review.rating} out of 5 stars`}
                            >
                              {Array.from({ length: 5 }, (_, index) => (
                                <span key={index}>
                                  {index < review.rating ? "★" : "☆"}
                                </span>
                              ))}
                            </div>
                            <time
                              dateTime={review.createdAt}
                              className="text-xs text-slate-500"
                            >
                              {new Date(review.createdAt).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </time>
                          </div>
                          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">
                            {review.comment}
                          </p>
                        </article>
                      ))}
                    </div>

                    {reviews.totalPages > 1 && (
                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          disabled={reviewPage <= 1}
                          onClick={() => setReviewPage((page) => Math.max(1, page - 1))}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <span className="text-sm text-slate-500">
                          Page {reviews.page} of {reviews.totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={reviewPage >= reviews.totalPages}
                          onClick={() => setReviewPage((page) => page + 1)}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>
            </section>

            <aside className="space-y-6 lg:col-span-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                    {listing.condition}
                  </span>

                  <span className="text-xs text-slate-500">
                    {listing.views ?? 0} views
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
                  {listing.title}
                </h1>

                <p className="mt-4 text-3xl font-extrabold text-indigo-600">
                  BDT {formatPrice(listing.price)}
                </p>

                {isSold && (
                  <span className="mt-4 inline-block rounded-full bg-red-100 px-4 py-2 text-sm font-bold text-red-700">
                    SOLD — This product has been purchased
                  </span>
                )}

                <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Condition
                    </span>

                    <span className="font-semibold capitalize text-slate-800">
                      {listing.condition}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Location
                    </span>

                    <span className="text-right font-semibold text-slate-800">
                      {listing.location}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Product ID
                    </span>

                    <span className="font-mono text-xs text-slate-600">
                      {listing._id}
                    </span>
                  </div>
                </div>
              </section>

              <section
                id="purchase"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
              >
                <h2 className="text-xl font-bold text-slate-900">
                  {isSold ? "Product sold" : "Shipping information"}
                </h2>

                {isSold ? (
                  <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
                    This product has already been sold and is no longer
                    available for purchase.
                  </div>
                ) : (
                  <>
                    <p className="mt-2 text-sm text-slate-500">
                      Enter your delivery details to continue to secure
                      payment.
                    </p>

                    {sessionPending ? (
                      <div className="mt-6">
                        <Skeleton className="h-12 w-full" />
                      </div>
                    ) : !session?.user ? (
                      <div className="mt-6 space-y-4">
                        <p className="text-sm text-slate-600">
                          Please sign in with your buyer account before
                          placing an order.
                        </p>

                        <Link
                          href={`/login?returnTo=${encodeURIComponent(`/listings/${listingId}`)}`}
                          className="block"
                        >
                          <Button className="w-full">
                            Sign in to purchase
                          </Button>
                        </Link>
                      </div>
                    ) : isSellerOrAdmin ? (
                      <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                        Seller and admin accounts cannot purchase products.
                        Please use a buyer account.
                      </div>
                    ) : (
                      <form
                        onSubmit={handlePurchase}
                        className="mt-6 space-y-4"
                      >
                        <div>
                          <label
                            htmlFor="recipientName"
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            Recipient name
                          </label>

                          <input
                            id="recipientName"
                            required
                            minLength={2}
                            maxLength={100}
                            value={shipping.recipientName}
                            onChange={(event) =>
                              updateShipping(
                                "recipientName",
                                event.target.value
                              )
                            }
                            placeholder="Full name"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="phone"
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            Phone number
                          </label>

                          <input
                            id="phone"
                            type="tel"
                            required
                            minLength={7}
                            maxLength={20}
                            value={shipping.phone}
                            onChange={(event) =>
                              updateShipping("phone", event.target.value)
                            }
                            placeholder="Your contact number"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="address"
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            Delivery address
                          </label>

                          <textarea
                            id="address"
                            required
                            minLength={5}
                            maxLength={300}
                            rows={3}
                            value={shipping.address}
                            onChange={(event) =>
                              updateShipping(
                                "address",
                                event.target.value
                              )
                            }
                            placeholder="House, road, area..."
                            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="city"
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            City
                          </label>

                          <input
                            id="city"
                            required
                            minLength={2}
                            maxLength={100}
                            value={shipping.city}
                            onChange={(event) =>
                              updateShipping("city", event.target.value)
                            }
                            placeholder="Your city"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="postalCode"
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            Postal code (optional)
                          </label>

                          <input
                            id="postalCode"
                            maxLength={20}
                            value={shipping.postalCode}
                            onChange={(event) =>
                              updateShipping(
                                "postalCode",
                                event.target.value
                              )
                            }
                            placeholder="Postal code"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        </div>

                        {purchaseError && (
                          <p
                            role="alert"
                            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                          >
                            {purchaseError}
                          </p>
                        )}

                        <Button
                          type="submit"
                          loading={submitting}
                          disabled={submitting}
                          className="w-full"
                        >
                          {submitting
                            ? "Preparing secure checkout..."
                            : "Continue to payment"}
                        </Button>

                        <p className="text-center text-xs text-slate-500">
                          You will be redirected to Stripe for payment.
                        </p>
                      </form>
                    )}
                  </>
                )}
              </section>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <>
          <Header />

          <main className="mx-auto min-h-screen max-w-7xl space-y-4 px-4 py-10 sm:px-6">
            <Skeleton className="h-105 rounded-2xl" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-32 w-full" />
          </main>

          <Footer />
        </>
      }
    >
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
