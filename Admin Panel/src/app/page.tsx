"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BACKEND_URL } from "@/lib/backend";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    async function route() {
      try {
        const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
          credentials: "include",
          cache: "no-store",
        });
        router.replace(res.ok ? "/dashboard" : "/login");
      } catch {
        router.replace("/login");
      }
    }
    route();
  }, [router]);

  return (
    <div className="min-h-screen bg-background text-muted-foreground flex items-center justify-center text-sm">
      Loading...
    </div>
  );
}
