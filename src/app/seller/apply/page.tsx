"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/api-fetch";

type ApplyResponse = {
  success: boolean;
  message: string;
  data?: {
    status?: string;
  };
};

export default function SellerApplyPage() {
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiFetch<ApplyResponse>(
        "/api/sellers/apply",
        {
          method: "POST",
          body: JSON.stringify({
            businessName,
            businessDescription,
            nidOrDocument,
          }),
        },
      );

      if (!response.success) {
        throw new Error(response.message || "Application submission failed");
      }

      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit your application.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/seller/dashboard"
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          ← Back to Seller Dashboard
        </Link>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {submitted ? (
            <div className="py-8 text-center">
              <div className="text-4xl text-emerald-600">✓</div>
              <h1 className="mt-4 text-2xl font-bold text-slate-900">
                Application submitted
              </h1>
              <p className="mt-3 text-slate-600">
                Your seller application has been submitted successfully.
                Please wait for admin review.
              </p>
              <Link
                href="/seller/dashboard"
                className="mt-6 inline-block rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-emerald-700">
                BEC HEDAW SELLER REGISTRATION
              </p>

              <h1 className="mt-2 text-3xl font-bold text-slate-900">
                Apply to become a seller
              </h1>

              <p className="mt-2 text-sm text-slate-600">
                Provide your business information for admin review.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                <div>
                  <label
                    htmlFor="businessName"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Business name
                  </label>
                  <input
                    id="businessName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    placeholder="Enter your business name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="businessDescription"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Business description
                  </label>
                  <textarea
                    id="businessDescription"
                    required
                    minLength={20}
                    maxLength={1000}
                    rows={5}
                    value={businessDescription}
                    onChange={(event) =>
                      setBusinessDescription(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    placeholder="Describe your business (at least 20 characters)"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    {businessDescription.length}/1000 characters
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="nidOrDocument"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    NID or business document information
                  </label>
                  <input
                    id="nidOrDocument"
                    type="text"
                    required
                    maxLength={500}
                    value={nidOrDocument}
                    onChange={(event) => setNidOrDocument(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    placeholder="Enter document information"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting..." : "Submit Application"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
