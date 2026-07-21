import { db } from "@/lib/db";
import { eventSettings } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { logAudit } from "./audit";

export async function getEventSettings() {
  const [settings] = await db
    .select()
    .from(eventSettings)
    .where(eq(eventSettings.id, 1))
    .limit(1);

  if (!settings) {
    // Seed default settings on first access
    const [created] = await db
      .insert(eventSettings)
      .values({ id: 1 })
      .returning();
    return created;
  }

  return settings;
}

export async function updateEventSettings(
  data: Partial<{
    eventName: string;
    eventDate: Date | null;
    venue: string;
    logoUrl: string;
    primaryColor: string;
    accentColor: string;
    registrationOpen: boolean;
    showQr: boolean;
    showRegistrationNumber: boolean;
    badgeLayout: string;
    badgeFontSize: number;
  }>,
  actorId: string,
  actorLabel: string
) {
  const [updated] = await db
    .update(eventSettings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(eventSettings.id, 1))
    .returning();

  await logAudit("settings.updated", {
    actorId,
    actorLabel,
    meta: { changes: Object.keys(data) },
  });

  return updated;
}
