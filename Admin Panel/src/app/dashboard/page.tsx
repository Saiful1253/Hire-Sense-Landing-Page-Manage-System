"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";
import { BACKEND_URL } from "@/lib/backend";
import type { AdminSessionPayload } from "@/lib/backend";

export default function DashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminSessionPayload | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          router.replace("/login");
          return;
        }
        const data = await res.json();
        setAdmin(data.admin);
      } catch {
        router.replace("/login");
      } finally {
        setChecking(false);
      }
    }
    checkSession();
  }, [router]);

  if (checking || !admin) {
    return (
      <div className="min-h-screen bg-background text-muted-foreground flex items-center justify-center text-sm">
        Loading dashboard...
      </div>
    );
  }

  return <DashboardClient admin={admin} />;
}
