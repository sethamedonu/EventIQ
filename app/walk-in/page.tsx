import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { WalkInForm } from "@/components/forms/walk-in-form";

export const metadata: Metadata = { title: "Walk-in Registration" };

export default async function WalkInPage() {
  const session = await auth();
  if (!session) redirect("/auth");
  if (session.user.role === "checkin_officer") redirect("/check-in");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar userRole={session.user.role} userName={session.user.displayName} userEmail={session.user.email} />
      <main className="flex-1 lg:pl-64">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Walk-in Registration</h1>
            <p className="mt-1 text-muted-foreground">Register a delegate who is present at the venue.</p>
          </div>
          <WalkInForm />
        </div>
      </main>
    </div>
  );
}
