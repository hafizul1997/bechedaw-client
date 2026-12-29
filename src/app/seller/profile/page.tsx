
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";
import { uploadCloudinaryImage } from "@/lib/api/cloudinary-upload";
import { toast } from "sonner";

interface BuyerProfile {
  name: string;
  email: string;
  image: string | null;
  role: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ProfileResponse {
  success: boolean;
  message?: string;
  data: BuyerProfile;
}

export default function BuyerProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [profile, setProfile] = useState<BuyerProfile | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    let active = true;

    async function loadProfile() {
      try {
        setError("");

        const response = await apiFetch<ProfileResponse>(
          "/api/sellers/profile"
        );

        if (!active) return;

        setProfile(response.data);
        setName(response.data.name || "");
        setImage(response.data.image || "");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load your profile."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [isPending, session, router]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError("Name must contain between 2 and 80 characters.");
      return;
    }

    if (trimmedImage) {
      try {
        const parsedUrl = new URL(trimmedImage);

        if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
          setError("Image URL must use HTTP or HTTPS.");
          return;
        }
      } catch {
        setError("Please enter a valid image URL.");
        return;
      }
    }

    try {
      setSaving(true);

      let imageToSave = trimmedImage;

      if (selectedImageFile) {
        imageToSave = await uploadCloudinaryImage(selectedImageFile, "profile");
      }

      const response = await apiFetch<ProfileResponse>(
        "/api/sellers/profile",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: trimmedName,
            image: imageToSave || null,
          }),
        }
      );

      setProfile(response.data);
      setName(response.data.name || "");
      setImage(response.data.image || "");
      setSelectedImageFile(null);
      window.dispatchEvent(new Event("bechedaw:profile-updated"));
      setSuccess(response.message || "Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    try {
      await signOut();
      toast.success("Logged out successfully.", { duration: 6000 });
      await new Promise((resolve) => setTimeout(resolve, 1500));
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Could not log out. Please try again.");
    }
  }

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading your profile...</p>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Redirecting to login...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link
            href="/seller/dashboard"
            className="text-xl font-bold text-slate-900"
          >
            Bechedaw
          </Link>

          <nav className="flex items-center gap-4">
            <Link
              href="/seller/dashboard"
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              Dashboard
            </Link>

            <Link
              href="/seller/listings"
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              My Listings
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            My Profile
          </h1>
          <p className="mt-2 text-slate-600">
            View and update your account information.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        {profile && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-8 flex items-center gap-4">
              {profile.image ? (
                <Image
                  src={profile.image}
                  alt="Profile"
                  width={80}
                  height={80}
                  className="h-20 w-20 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
                  {(profile.name || "U").charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {profile.name}
                </h2>
                <p className="text-sm text-slate-500">
                  {profile.email}
                </p>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>

                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-600"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Email address cannot be changed here.
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-image"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Profile Image URL
                </label>

                <input
                  id="profile-image"
                  type="url"
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="https://example.com/profile.jpg"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Enter a publicly accessible image URL, or leave it empty.
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-file"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Upload Profile Picture
                </label>
                <input
                  id="profile-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    setSelectedImageFile(event.target.files?.[0] ?? null)
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-700"
                />
                <p className="mt-2 text-xs text-slate-500">
                  JPG, PNG or WebP. Maximum 5 MB.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Profile"}
                </button>

                <Link
                  href="/seller/dashboard"
                  className="rounded-lg border border-slate-300 px-6 py-3 text-center font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Back to Dashboard
                </Link>
              </div>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
