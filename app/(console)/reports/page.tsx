import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ReportsClient } from "@/components/shared/reports-client";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage() {
  const session = await auth();
  if (!session) redirect("/auth");
  if (session.user.role === "checkin_officer") redirect("/check-in");
  return <ReportsClient />;
}
