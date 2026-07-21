import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDashboardStats } from "@/lib/services/participant";
import { getAuditLogs } from "@/lib/services/audit";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [stats, activity] = await Promise.all([
    getDashboardStats(),
    getAuditLogs({ page: 1, limit: 10 }),
  ]);

  return NextResponse.json({ stats, activity: activity.rows });
}
