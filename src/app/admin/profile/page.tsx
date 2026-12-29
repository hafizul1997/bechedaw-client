"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { apiFetch } from "@/lib/api/api-fetch";
import { uploadCloudinaryImage } from "@/lib/api/cloudinary-upload";

interface AdminProfile {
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
  data: AdminProfile;
}

export default function AdminProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [profile, setProfile] = useState<AdminProfile | null>(null);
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
          "/api/admin/profile"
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
              : "Failed to load admin profile."
          );
        }
      } finally {
        if (active) setLoading(false);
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
        imageToSave = await uploadCloudinaryImage(
          selectedImageFile,
          "profile",
        );
      }

      const response = await apiFetch<ProfileResponse>(
        "/api/admin/profile",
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
      setSuccess(response.message || "Admin profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update admin profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading admin profile...</p>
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
          <Link href="/admin/dashboard" className="text-xl font-bold text-slate-900">
            Bechedaw Admin
          </Link>

          <nav className="flex items-center gap-4">
            <Link
              href="/admin/dashboard"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Dashboard
            </Link>
            <Link
              href="/"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Home
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Admin Profile</h1>
          <p className="mt-2 text-slate-600">
            View and update your administrator account information.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {profile && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-8 flex items-center gap-4">
              {profile.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.image}
                  alt="Admin profile"
                  className="h-20 w-20 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-bold text-indigo-700">
                  {(profile.name || "A").charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <h2 className="text-lg font-bold text-slate-900">{profile.name}</h2>
                <p className="text-sm text-slate-500">{profile.email}</p>
                <span className="mt-1 inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {profile.role}
                </span>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label htmlFor="admin-profile-name" className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  id="admin-profile-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label htmlFor="admin-profile-email" className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="admin-profile-email"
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
                <label htmlFor="admin-profile-image" className="mb-2 block text-sm font-semibold text-slate-700">
                  Profile Image URL
                </label>
                <input
                  id="admin-profile-image"
                  type="url"
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="https://example.com/profile.jpg"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Enter a publicly accessible image URL, or leave it empty.
                </p>

                <label htmlFor="admin-profile-upload" className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
                  Or Upload Image From Computer
                </label>
                <input
                  id="admin-profile-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    setSelectedImageFile(event.target.files?.[0] || null)
                  }
                  className="block w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-semibold file:text-indigo-700"
                />
                <p className="mt-2 text-xs text-slate-500">
                  JPG, PNG or WebP. Maximum file size: 5 MB.
                  {selectedImageFile
                    ? ` Selected: ${selectedImageFile.name}`
                    : ""}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Profile"}
                </button>
                <Link
                  href="/admin/dashboard"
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
