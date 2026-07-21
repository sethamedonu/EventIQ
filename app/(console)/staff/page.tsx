import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { StaffClient } from "@/components/shared/staff-client";

export const metadata: Metadata = { title: "Staff Management" };

export default async function StaffPage() {
  const session = await auth();
  if (!session) redirect("/auth");
  if (session.user.role !== "admin") redirect("/dashboard");
  return <StaffClient currentUserId={session.user.id} />;
}
