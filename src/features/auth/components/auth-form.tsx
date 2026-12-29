
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "@/lib/auth/auth-client";
import { toast } from "sonner";

interface AuthFormProps {
  mode: "login" | "register";
}

type RegistrationRole = "user" | "seller";

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegistrationRole>("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = isRegister
        ? await signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
            fetchOptions: {
              body: {
                accountType: role === "seller" ? "seller" : "buyer",
              },
            },
            callbackURL: "/dashboard",
          })
        : await signIn.email({
            email: email.trim(),
            password,
            rememberMe: true,
          });

      if (result.error) {
        const message = result.error.message || "Authentication failed.";
        setError(message);
        toast.error(message, { duration: 8000 });
        return;
      }

      const requestedReturnTo = new URLSearchParams(
        window.location.search
      ).get("returnTo");

      const safeReturnTo =
        requestedReturnTo &&
        requestedReturnTo.startsWith("/") &&
        !requestedReturnTo.startsWith("//")
          ? requestedReturnTo
          : "/dashboard";

      toast.success(
        isRegister
          ? "Account created successfully!"
          : "Login successful! Welcome back.",
        { duration: 8000 }
      );

      await new Promise((resolve) => setTimeout(resolve, 3000));
      router.replace(safeReturnTo);
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";

      setError(message);
      toast.error(message, { duration: 8000 });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          Bechedaw<span className="text-emerald-600">.</span>
        </Link>

        <div className="mt-8">
          <h1 className="text-2xl font-bold text-slate-900">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isRegister
              ? "Join Bechedaw and start exploring the marketplace."
              : "Sign in to continue to your account."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {isRegister && (
            <>
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Full name
                </label>

                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-slate-400 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  I want to
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`cursor-pointer rounded-lg border p-4 transition ${
                      role === "user"
                        ? "border-emerald-600 bg-emerald-50"
                        : "border-slate-300 hover:border-emerald-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="user"
                      checked={role === "user"}
                      onChange={() => setRole("user")}
                      className="sr-only"
                    />

                    <span className="block text-sm font-semibold text-slate-900">
                      Buy
                    </span>

                    <span className="mt-1 block text-xs text-slate-500">
                      Browse and buy products
                    </span>
                  </label>

                  <label
                    className={`cursor-pointer rounded-lg border p-4 transition ${
                      role === "seller"
                        ? "border-emerald-600 bg-emerald-50"
                        : "border-slate-300 hover:border-emerald-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="seller"
                      checked={role === "seller"}
                      onChange={() => setRole("seller")}
                      className="sr-only"
                    />

                    <span className="block text-sm font-semibold text-slate-900">
                      Sell
                    </span>

                    <span className="mt-1 block text-xs text-slate-500">
                      Apply to become a seller
                    </span>
                  </label>
                </div>

                {role === "seller" && (
                  <p className="mt-2 text-xs text-amber-700">
                    Your seller account will remain pending until an admin
                    approves your application.
                  </p>
                )}
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-slate-400 bg-white px-4 py-3 pr-20 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                className="absolute inset-y-0 right-3 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-semibold text-emerald-700 hover:underline"
          >
            {isRegister ? "Sign in" : "Create account"}
          </Link>
        </p>
      </div>
    </main>
  );
}
