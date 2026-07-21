import { NextRequest, NextResponse } from "next/server";
import { registerParticipant } from "@/lib/services/participant";
import { getEventSettings } from "@/lib/services/settings";
import { registerParticipantSchema } from "@/lib/validations/participant";

export async function POST(req: NextRequest) {
  const settings = await getEventSettings();

  if (!settings.registrationOpen) {
    return NextResponse.json(
      { error: "Registration is currently closed." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = registerParticipantSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const participant = await registerParticipant(parsed.data, "online");
    return NextResponse.json(
      {
        id: participant.id,
        registrationNumber: participant.registrationNumber,
        fullName: participant.fullName,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
