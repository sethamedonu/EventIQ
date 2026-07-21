import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getParticipantById,
  updateParticipant,
  softDeleteParticipant,
  restoreParticipant,
  checkInParticipant,
  recordBadgePrint,
} from "@/lib/services/participant";
import { editParticipantSchema } from "@/lib/validations/participant";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const participant = await getParticipantById(id);
  if (!participant) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(participant);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { action, ...rest } = body;

  try {
    if (action === "check-in") {
      const updated = await checkInParticipant(id, session.user.id, session.user.displayName);
      return NextResponse.json(updated);
    }

    if (action === "print-badge") {
      const updated = await recordBadgePrint(id, session.user.id, session.user.displayName);
      return NextResponse.json(updated);
    }

    if (action === "restore") {
      const restored = await restoreParticipant(id, session.user.id, session.user.displayName);
      return NextResponse.json(restored);
    }

    const parsed = editParticipantSchema.safeParse({ id, ...rest });
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { id: _id, ...data } = parsed.data;
    const updated = await updateParticipant(id, data, session.user.id, session.user.displayName);
    return NextResponse.json(updated);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Operation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (session.user.role !== "admin" && session.user.role !== "registration_officer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  try {
    await softDeleteParticipant(id, session.user.id, session.user.displayName);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
