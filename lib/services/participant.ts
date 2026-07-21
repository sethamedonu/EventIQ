import { db } from "@/lib/db";
import { participants } from "@/drizzle/schema";
import {
  eq,
  isNull,
  isNotNull,
  ilike,
  or,
  sql,
  desc,
  and,
} from "drizzle-orm";
import { logAudit } from "./audit";

function generateRegNumber(): string {
  const prefix = "REG";
  const num = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${num}`;
}

export async function registerParticipant(
  data: {
    fullName: string;
    email: string;
    organisation: string;
    phone?: string;
    position?: string;
  },
  type: "online" | "walk_in" = "online",
  actorId?: string,
  actorLabel?: string
) {
  // Check if email already registered (non-deleted)
  const existing = await db
    .select({ id: participants.id })
    .from(participants)
    .where(
      and(
        eq(participants.email, data.email.toLowerCase()),
        isNull(participants.deletedAt)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    throw new Error("This email address is already registered.");
  }

  // Generate unique registration number
  let registrationNumber = generateRegNumber();
  let attempts = 0;
  while (attempts < 5) {
    const conflict = await db
      .select({ id: participants.id })
      .from(participants)
      .where(eq(participants.registrationNumber, registrationNumber))
      .limit(1);
    if (conflict.length === 0) break;
    registrationNumber = generateRegNumber();
    attempts++;
  }

  const [participant] = await db
    .insert(participants)
    .values({
      fullName: data.fullName.trim(),
      email: data.email.toLowerCase(),
      organisation: data.organisation.trim(),
      phone: data.phone || null,
      position: data.position || null,
      registrationNumber,
      registrationType: type,
      createdBy: actorId ?? null,
    })
    .returning();

  await logAudit(
    type === "walk_in"
      ? "participant.walk_in_registered"
      : "participant.registered",
    {
      entity: "participant",
      entityId: participant.id,
      actorId: actorId ?? null,
      actorLabel: actorLabel ?? null,
      meta: { name: data.fullName, email: data.email },
    }
  );

  return participant;
}

export async function getParticipants(opts: {
  page?: number;
  limit?: number;
  search?: string;
  checkedIn?: boolean;
}) {
  const { page = 1, limit = 50, search, checkedIn } = opts;
  const offset = (page - 1) * limit;

  const conditions = [isNull(participants.deletedAt)];

  if (search) {
    const q = `%${search.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(
        ilike(participants.fullName, q),
        ilike(participants.email, q),
        ilike(participants.organisation, q),
        ilike(participants.registrationNumber, q)
      )!
    );
  }

  if (checkedIn === true) conditions.push(isNotNull(participants.checkedInAt));
  if (checkedIn === false) conditions.push(isNull(participants.checkedInAt));

  const where = and(...conditions);

  const [rows, [{ count }]] = await Promise.all([
    db
      .select()
      .from(participants)
      .where(where)
      .orderBy(desc(participants.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(participants)
      .where(where),
  ]);

  return { rows, total: count, page, limit };
}

export async function getParticipantById(id: string) {
  const [participant] = await db
    .select()
    .from(participants)
    .where(and(eq(participants.id, id), isNull(participants.deletedAt)))
    .limit(1);
  return participant ?? null;
}

export async function updateParticipant(
  id: string,
  data: Partial<{
    fullName: string;
    email: string;
    organisation: string;
    phone: string;
    position: string;
  }>,
  actorId: string,
  actorLabel: string
) {
  const [updated] = await db
    .update(participants)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(participants.id, id), isNull(participants.deletedAt)))
    .returning();

  if (!updated) throw new Error("Participant not found");

  await logAudit("participant.edited", {
    entity: "participant",
    entityId: id,
    actorId,
    actorLabel,
    meta: { changes: data },
  });

  return updated;
}

export async function softDeleteParticipant(
  id: string,
  actorId: string,
  actorLabel: string
) {
  const [deleted] = await db
    .update(participants)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(participants.id, id), isNull(participants.deletedAt)))
    .returning();

  if (!deleted) throw new Error("Participant not found");

  await logAudit("participant.deleted", {
    entity: "participant",
    entityId: id,
    actorId,
    actorLabel,
    meta: { name: deleted.fullName },
  });

  return deleted;
}

export async function restoreParticipant(
  id: string,
  actorId: string,
  actorLabel: string
) {
  const [restored] = await db
    .update(participants)
    .set({ deletedAt: null, updatedAt: new Date() })
    .where(eq(participants.id, id))
    .returning();

  if (!restored) throw new Error("Participant not found");

  await logAudit("participant.restored", {
    entity: "participant",
    entityId: id,
    actorId,
    actorLabel,
    meta: { name: restored.fullName },
  });

  return restored;
}

export async function checkInParticipant(
  id: string,
  actorId: string,
  actorLabel: string
) {
  const [updated] = await db
    .update(participants)
    .set({
      checkedInAt: new Date(),
      checkedInBy: actorId,
      updatedAt: new Date(),
    })
    .where(and(eq(participants.id, id), isNull(participants.deletedAt)))
    .returning();

  if (!updated) throw new Error("Participant not found");

  await logAudit("participant.checked_in", {
    entity: "participant",
    entityId: id,
    actorId,
    actorLabel,
    meta: { name: updated.fullName },
  });

  return updated;
}

export async function recordBadgePrint(id: string, actorId: string, actorLabel: string) {
  const [updated] = await db
    .update(participants)
    .set({
      badgePrintCount: sql`${participants.badgePrintCount} + 1`,
      badgePrintedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(and(eq(participants.id, id), isNull(participants.deletedAt)))
    .returning();

  if (!updated) throw new Error("Participant not found");

  await logAudit("badge.printed", {
    entity: "participant",
    entityId: id,
    actorId,
    actorLabel,
    meta: { name: updated.fullName, printCount: updated.badgePrintCount },
  });

  return updated;
}

export async function getDashboardStats() {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [total, checkedIn, walkIns, today] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(participants)
      .where(isNull(participants.deletedAt)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(participants)
      .where(
        and(isNull(participants.deletedAt), isNotNull(participants.checkedInAt))
      ),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(participants)
      .where(
        and(
          isNull(participants.deletedAt),
          eq(participants.registrationType, "walk_in")
        )
      ),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(participants)
      .where(
        and(
          isNull(participants.deletedAt),
          sql`${participants.createdAt} >= ${startOfDay}`
        )
      ),
  ]);

  const t = total[0].count;
  const c = checkedIn[0].count;

  return {
    total: t,
    checkedIn: c,
    pending: t - c,
    walkIns: walkIns[0].count,
    today: today[0].count,
  };
}

export async function getAllParticipantsForExport() {
  return db
    .select()
    .from(participants)
    .where(isNull(participants.deletedAt))
    .orderBy(participants.fullName);
}
