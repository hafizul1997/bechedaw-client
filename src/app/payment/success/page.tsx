
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";

interface RecoveryResponse {
  success: boolean;
  message?: string;
  data?: {
    sessionId: string;
    paymentStatus: string;
    orderStatus: string;
  };
}

type PaymentStatus = "checking" | "success" | "error";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const sessionId = searchParams.get("session_id") || "";

  const [status, setStatus] = useState<PaymentStatus>("checking");
  const [message, setMessage] = useState(
    "Verifying your payment securely..."
  );

  useEffect(() => {
    if (isPending || !session || !sessionId) {
      return;
    }

    let active = true;

    async function verifyPayment() {
      try {
        const response = await apiFetch<RecoveryResponse>(
          "/api/payments/recover",
          {
            method: "POST",
            body: JSON.stringify({ sessionId }),
          }
        );

        if (!active) return;

        const paymentConfirmed =
          response.success === true &&
          response.data?.paymentStatus === "paid" &&
          response.data?.orderStatus === "confirmed";

        if (!paymentConfirmed) {
          setStatus("error");
          setMessage(
            response.message ||
              "The payment has not yet been confirmed. Please check your orders."
          );
          return;
        }

        setStatus("success");
        setMessage("Your payment has been verified successfully.");
      } catch (error) {
        if (!active) return;

        setStatus("error");
        setMessage(
          error instanceof Error
            ? error.message
            : "We could not verify your payment."
        );
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, [session, isPending, sessionId]);

  if (isPending) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <h1 className="text-xl font-bold text-slate-900">
            Checking your account
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            Please wait...
          </p>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Sign in required
          </h1>

          <p className="mt-3 text-slate-600">
            Please sign in to securely verify your payment.
          </p>

          <Link
            href={`/login?callbackURL=${encodeURIComponent(
              `/payment/success?session_id=${sessionId}`
            )}`}
            className="mt-7 inline-flex w-full justify-center rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Sign In
          </Link>
        </div>
      </main>
    );
  }

  if (!sessionId) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Payment Session Missing
          </h1>

          <p className="mt-3 text-slate-600">
            We could not find the payment session ID. Please check your order status.
          </p>

          <Link
            href="/buyer/orders"
            className="mt-7 inline-flex w-full justify-center rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Check My Orders
          </Link>
        </div>
      </main>
    );
  }

  if (status === "checking") {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

          <h1 className="text-xl font-bold text-slate-900">
            Verifying Payment
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            {message}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        {status === "success" ? (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700">
              ✓
            </div>

            <h1 className="mt-5 text-2xl font-bold text-slate-900">
              Payment Successful
            </h1>

            <p className="mt-3 text-slate-600">
              {message}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Your order is confirmed.
            </p>

            <Link
              href="/buyer/orders"
              className="mt-7 inline-flex w-full justify-center rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              View My Orders
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl text-amber-700">
              !
            </div>

            <h1 className="mt-5 text-2xl font-bold text-slate-900">
              Payment Not Verified
            </h1>

            <p className="mt-3 break-all text-sm text-slate-600">
              {message}
            </p>

            <p className="mt-3 text-sm text-slate-500">
              Please check your order status before attempting another payment.
            </p>

            <Link
              href="/buyer/orders"
              className="mt-7 inline-flex w-full justify-center rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Check My Orders
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center">
          <p className="text-slate-600">
            Loading payment status...
          </p>
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
