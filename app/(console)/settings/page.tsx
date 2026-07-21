import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SettingsClient } from "@/components/shared/settings-client";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session) redirect("/auth");
  if (session.user.role !== "admin") redirect("/dashboard");
  return (
    <div className="mx-auto max-w-3xl">
      <SettingsClient />
    </div>
  );
}
