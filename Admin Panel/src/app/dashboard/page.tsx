import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import DashboardClient from "@/components/DashboardClient";

async function DashboardAuthGate() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/login");
  }

  return <DashboardClient admin={session} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
          Loading dashboard...
        </div>
      }
    >
      <DashboardAuthGate />
    </Suspense>
  );
}
