"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl text-amber-700">
          !
        </div>

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Payment Cancelled
        </h1>

        <p className="mt-3 text-slate-600">
          You cancelled or did not complete the checkout process.
          Your payment has not been confirmed.
        </p>

        {orderId && (
          <p className="mt-3 break-all text-xs text-slate-500">
            Order reference: {orderId}
          </p>
        )}

        <p className="mt-4 text-sm text-slate-500">
          Check your order status before trying another payment.
          An unpaid order may remain pending until it expires.
        </p>

        <Link
          href="/buyer/orders"
          className="mt-7 inline-flex w-full justify-center rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >
          View My Orders
        </Link>

        <Link
          href="/listings"
          className="mt-3 inline-flex w-full justify-center rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center">
          <p className="text-slate-600">Loading...</p>
        </main>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
