import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getEventSettings, updateEventSettings } from "@/lib/services/settings";
import { getSignupToken, setSignupToken } from "@/lib/services/staff";
import { signupTokenSchema } from "@/lib/validations/staff";
import { z } from "zod";

const eventSettingsSchema = z.object({
  eventName: z.string().min(1).max(255).optional(),
  venue: z.string().max(255).optional(),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  registrationOpen: z.boolean().optional(),
  showQr: z.boolean().optional(),
  showRegistrationNumber: z.boolean().optional(),
  badgeLayout: z.string().optional(),
  badgeFontSize: z.number().int().min(8).max(32).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [settings, signupToken] = await Promise.all([
    getEventSettings(),
    session.user.role === "admin" ? getSignupToken() : Promise.resolve(null),
  ]);

  return NextResponse.json({ settings, signupToken });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { action } = body;

  try {
    if (action === "update-signup-token") {
      const parsed = signupTokenSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
      }
      await setSignupToken(parsed.data.token, parsed.data.maxUses, session.user.id, session.user.displayName);
      return NextResponse.json({ ok: true });
    }

    const parsed = eventSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const updated = await updateEventSettings(parsed.data, session.user.id, session.user.displayName);
    return NextResponse.json(updated);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
