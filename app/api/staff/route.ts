import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAllStaff, createStaff } from "@/lib/services/staff";
import { createStaffSchema } from "@/lib/validations/staff";

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const staff = await getAllStaff();
  return NextResponse.json(staff);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const staff = await createStaff(parsed.data, session.user.id, session.user.displayName);
    return NextResponse.json(staff, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create staff";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
