import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AuditClient } from "@/components/shared/audit-client";

export const metadata: Metadata = { title: "Audit Log" };

export default async function AuditPage() {
  const session = await auth();
  if (!session) redirect("/auth");
  if (session.user.role !== "admin") redirect("/dashboard");
  return <AuditClient />;
}
