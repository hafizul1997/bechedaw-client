
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";

type DashboardUser = {
  role?: string;
  accountType?: string;
  sellerStatus?: string;
};

export default function DashboardRedirect() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const user = session.user as typeof session.user & DashboardUser;
    const userRole = user.role || user.accountType;

    if (userRole === "admin") {
      router.replace("/admin/dashboard");
    } else if (userRole === "seller") {
      router.replace("/seller/dashboard");
    } else {
      router.replace("/buyer/dashboard");
    }
  }, [session, isPending, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <p className="text-sm font-medium text-slate-600">
        Loading your dashboard...
      </p>
    </main>
  );
}
