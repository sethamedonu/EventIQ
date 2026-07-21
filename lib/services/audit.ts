import { db } from "@/lib/db";
import { auditLogs } from "@/drizzle/schema";
import { desc, sql, and, gte, lte } from "drizzle-orm";

export type AuditAction =
  | "participant.registered"
  | "participant.walk_in_registered"
  | "participant.edited"
  | "participant.deleted"
  | "participant.restored"
  | "participant.checked_in"
  | "participant.checked_out"
  | "badge.printed"
  | "user.login"
  | "user.logout"
  | "staff.created"
  | "staff.self_signup"
  | "staff.role_changed"
  | "staff.disabled"
  | "staff.enabled"
  | "staff.password_reset"
  | "settings.updated";

export async function logAudit(
  action: AuditAction,
  opts: {
    entity?: string;
    entityId?: string | null;
    actorId?: string | null;
    actorLabel?: string | null;
    meta?: Record<string, unknown>;
  } = {}
) {
  try {
    await db.insert(auditLogs).values({
      action,
      entity: opts.entity ?? null,
      entityId: opts.entityId ?? null,
      actorId: opts.actorId ?? null,
      actorLabel: opts.actorLabel ?? null,
      meta: opts.meta ?? {},
    });
  } catch {
    // Audit logging should never crash the main operation
    console.error("[audit] Failed to write audit log:", action);
  }
}

export async function getAuditLogs(opts: {
  page?: number;
  limit?: number;
  from?: Date;
  to?: Date;
}) {
  const { page = 1, limit = 50, from, to } = opts;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (from) conditions.push(gte(auditLogs.createdAt, from));
  if (to) conditions.push(lte(auditLogs.createdAt, to));

  const [rows, [{ count }]] = await Promise.all([
    db
      .select()
      .from(auditLogs)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(auditLogs)
      .where(conditions.length ? and(...conditions) : undefined),
  ]);

  return { rows, total: count, page, limit };
}
