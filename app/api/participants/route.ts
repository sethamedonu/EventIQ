import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getParticipants, registerParticipant } from "@/lib/services/participant";
import { registerParticipantSchema } from "@/lib/validations/participant";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const page = Number(searchParams.get("page") ?? 1);
  const limit = Number(searchParams.get("limit") ?? 50);
  const search = searchParams.get("search") ?? undefined;
  const checkedIn = searchParams.has("checkedIn")
    ? searchParams.get("checkedIn") === "true"
    : undefined;

  const result = await getParticipants({ page, limit, search, checkedIn });
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = registerParticipantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const participant = await registerParticipant(
      parsed.data,
      "walk_in",
      session.user.id,
      session.user.displayName
    );
    return NextResponse.json(participant, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to register";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
