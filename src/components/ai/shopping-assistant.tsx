"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface AssistantListing {
  id: string;
  title: string;
  description?: string;
  price: number;
  image?: string | null;
  condition?: string;
  location?: string;
}

interface AssistantResponse {
  success: boolean;
  message?: string;
  data: {
    answer: string;
    listings: AssistantListing[];
  };
}

interface ChatMessage {
  id: number;
  role: "assistant" | "user";
  content: string;
  listings?: AssistantListing[];
}

export default function ShoppingAssistant() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hello! I'm Bechedaw's shopping assistant. Tell me what product you're looking for, your budget, or preferred location. I'll search our approved marketplace listings.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const question = message.trim();

    if (question.length < 2 || loading) return;

    if (question.length > 1000) {
      setError("Please keep your message within 1000 characters.");
      return;
    }

    if (!API_URL) {
      setError("AI service is not configured. Please try again later.");
      return;
    }

    setError("");
    setMessage("");

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now(),
        role: "user",
        content: question,
      },
    ]);

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/ai/assistant/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: question }),
          signal: AbortSignal.timeout(60000),
        }
      );

      const result =
        (await response.json()) as AssistantResponse;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "The assistant could not respond."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: result.data.answer,
          listings: result.data.listings || [],
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.name === "TimeoutError"
            ? "The assistant took too long to respond. Please try again."
            : err.message
          : "Something went wrong. Please try again."
      );

      setMessage(question);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="shopping-assistant"
      className="bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
            AI Powered Shopping
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Meet your Bechedaw Assistant
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Describe what you need. Our AI assistant searches
            approved marketplace listings and helps you find
            relevant products.
          </p>
        </div>

        <div className="mt-9 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">
              AI
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Bechedaw Shopping Assistant
              </h3>
              <p className="text-xs text-emerald-600">
                Search real marketplace products
              </p>
            </div>
          </div>

          <div
            className="max-h-[520px] min-h-[230px] space-y-5 overflow-y-auto p-4 sm:p-6"
            aria-live="polite"
          >
            {messages.map((item) => (
              <div
                key={item.id}
                className={
                  item.role === "user"
                    ? "flex justify-end"
                    : "flex justify-start"
                }
              >
                <div
                  className={
                    item.role === "user"
                      ? "max-w-[90%] rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-3 text-sm leading-6 text-white sm:max-w-[75%]"
                      : "w-full max-w-[95%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-4 text-sm leading-6 text-slate-700 sm:max-w-[85%]"
                  }
                >
                  <p className="whitespace-pre-wrap">
                    {item.content}
                  </p>

                  {item.listings && item.listings.length > 0 && (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Products found in Bechedaw
                      </p>

                      {item.listings.map((listing) => (
                        <Link
                          key={listing.id}
                          href={`/listings/${listing.id}`}
                          className="block rounded-xl border border-slate-200 p-4 transition hover:border-indigo-400 hover:bg-indigo-50"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h4 className="font-bold text-slate-900">
                                {listing.title}
                              </h4>

                              <p className="mt-1 text-xs text-slate-500">
                                {listing.condition || "Condition not specified"}
                                {listing.location
                                  ? ` · ${listing.location}`
                                  : ""}
                              </p>
                            </div>

                            <span className="shrink-0 font-bold text-indigo-700">
                              AED {Number(listing.price).toLocaleString("en-AE")}
                            </span>
                          </div>

                          <span className="mt-3 inline-block text-xs font-bold text-indigo-600">
                            View product →
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                  Searching approved listings and preparing your answer...
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-white p-4 sm:p-5">
            {error && (
              <p
                role="alert"
                className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="assistant-message" className="sr-only">
                Ask the shopping assistant
              </label>

              <input
                id="assistant-message"
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={1000}
                minLength={2}
                disabled={loading}
                placeholder="Example: Find a used Samsung phone under 500 AED in Dubai"
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
              />

              <button
                type="submit"
                disabled={loading || message.trim().length < 2}
                style={{
                  display: "inline-flex",
                  minHeight: "48px",
                  minWidth: "110px",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  backgroundColor: "#4f46e5",
                  color: "#ffffff",
                  borderRadius: "12px",
                  padding: "12px 24px",
                  fontWeight: 700,
                  fontSize: "14px",
                  cursor: loading || message.trim().length < 2 ? "not-allowed" : "pointer",
                  opacity: loading || message.trim().length < 2 ? 0.6 : 1
                }}
              >
                {loading ? "Thinking..." : "Ask AI"}
              </button>
            </form>

            <p className="mt-3 text-center text-xs text-slate-400">
              Recommendations are based on actual approved Bechedaw listings.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

