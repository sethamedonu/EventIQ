import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateStaffRole, setStaffDisabled } from "@/lib/services/staff";
import { updateStaffRoleSchema, setStaffDisabledSchema } from "@/lib/validations/staff";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const { action } = body;

  try {
    if (action === "update-role") {
      const parsed = updateStaffRoleSchema.safeParse({ userId: id, role: body.role });
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
      }
      const updated = await updateStaffRole(id, parsed.data.role, session.user.id, session.user.displayName);
      return NextResponse.json(updated);
    }

    if (action === "set-disabled") {
      const parsed = setStaffDisabledSchema.safeParse({ userId: id, disabled: body.disabled });
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
      }
      const updated = await setStaffDisabled(id, parsed.data.disabled, session.user.id, session.user.displayName);
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Operation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
