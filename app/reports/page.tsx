import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { ReportsClient } from "@/components/shared/reports-client";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage() {
  const session = await auth();
  if (!session) redirect("/auth");
  if (session.user.role === "checkin_officer") redirect("/check-in");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar userRole={session.user.role} userName={session.user.displayName} userEmail={session.user.email} />
      <main className="flex-1 lg:pl-64">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <ReportsClient />
        </div>
      </main>
    </div>
  );
}
