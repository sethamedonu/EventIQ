import type { Metadata } from "next";
import { DashboardClient } from "@/components/shared/dashboard-client";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return <DashboardClient />;
}
