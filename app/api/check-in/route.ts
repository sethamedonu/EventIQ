import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getParticipants } from "@/lib/services/participant";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const search = searchParams.get("search") ?? "";

  if (!search.trim()) return NextResponse.json({ rows: [], total: 0 });

  const result = await getParticipants({ search, limit: 20, page: 1 });
  return NextResponse.json(result);
}
