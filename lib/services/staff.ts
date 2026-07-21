import { db } from "@/lib/db";
import { staffProfiles, signupSettings } from "@/drizzle/schema";
import { eq, ne, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { logAudit } from "./audit";

export async function createStaff(
  data: {
    email: string;
    password: string;
    displayName: string;
    role: "admin" | "registration_officer" | "checkin_officer";
  },
  actorId: string,
  actorLabel: string
) {
  const existing = await db
    .select({ id: staffProfiles.id })
    .from(staffProfiles)
    .where(eq(staffProfiles.email, data.email.toLowerCase()))
    .limit(1);

  if (existing.length > 0) throw new Error("Email already in use");

  const passwordHash = await bcrypt.hash(data.password, 12);

  const [staff] = await db
    .insert(staffProfiles)
    .values({
      email: data.email.toLowerCase(),
      displayName: data.displayName,
      passwordHash,
      role: data.role,
    })
    .returning();

  await logAudit("staff.created", {
    entity: "staff",
    entityId: staff.id,
    actorId,
    actorLabel,
    meta: { email: data.email, role: data.role },
  });

  return staff;
}

export async function selfSignupStaff(data: {
  email: string;
  password: string;
  displayName: string;
  token: string;
}) {
  // Check if any staff exist — first signup bypasses token
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(staffProfiles);

  if (count > 0) {
    // Validate token
    const [settings] = await db.select().from(signupSettings).where(eq(signupSettings.id, 1)).limit(1);

    if (!settings?.token) throw new Error("Signup is currently disabled");
    if (settings.token !== data.token) throw new Error("Invalid signup token");
    if (settings.tokenExpiresAt && settings.tokenExpiresAt < new Date()) {
      throw new Error("Signup token has expired");
    }
    if (settings.useCount >= settings.maxUses) {
      throw new Error("Signup token has reached its maximum uses");
    }

    // Increment use count
    await db
      .update(signupSettings)
      .set({ useCount: sql`${signupSettings.useCount} + 1` })
      .where(eq(signupSettings.id, 1));
  }

  const existing = await db
    .select({ id: staffProfiles.id })
    .from(staffProfiles)
    .where(eq(staffProfiles.email, data.email.toLowerCase()))
    .limit(1);

  if (existing.length > 0) throw new Error("Email already in use");

  const passwordHash = await bcrypt.hash(data.password, 12);

  // First user becomes admin
  const role = count === 0 ? "admin" : "registration_officer";

  const [staff] = await db
    .insert(staffProfiles)
    .values({
      email: data.email.toLowerCase(),
      displayName: data.displayName,
      passwordHash,
      role,
    })
    .returning();

  await logAudit("staff.self_signup", {
    entity: "staff",
    entityId: staff.id,
    actorId: staff.id,
    actorLabel: data.displayName,
    meta: { email: data.email },
  });

  return staff;
}

export async function getAllStaff() {
  return db
    .select({
      id: staffProfiles.id,
      email: staffProfiles.email,
      displayName: staffProfiles.displayName,
      role: staffProfiles.role,
      disabled: staffProfiles.disabled,
      createdAt: staffProfiles.createdAt,
    })
    .from(staffProfiles)
    .orderBy(staffProfiles.createdAt);
}

export async function updateStaffRole(
  userId: string,
  role: "admin" | "registration_officer" | "checkin_officer",
  actorId: string,
  actorLabel: string
) {
  const [updated] = await db
    .update(staffProfiles)
    .set({ role, updatedAt: new Date() })
    .where(eq(staffProfiles.id, userId))
    .returning();

  if (!updated) throw new Error("Staff member not found");

  await logAudit("staff.role_changed", {
    entity: "staff",
    entityId: userId,
    actorId,
    actorLabel,
    meta: { newRole: role },
  });

  return updated;
}

export async function setStaffDisabled(
  userId: string,
  disabled: boolean,
  actorId: string,
  actorLabel: string
) {
  if (userId === actorId) throw new Error("You cannot disable your own account");

  const [updated] = await db
    .update(staffProfiles)
    .set({ disabled, updatedAt: new Date() })
    .where(eq(staffProfiles.id, userId))
    .returning();

  if (!updated) throw new Error("Staff member not found");

  await logAudit(disabled ? "staff.disabled" : "staff.enabled", {
    entity: "staff",
    entityId: userId,
    actorId,
    actorLabel,
    meta: { email: updated.email },
  });

  return updated;
}

export async function getSignupToken() {
  const [settings] = await db
    .select()
    .from(signupSettings)
    .where(eq(signupSettings.id, 1))
    .limit(1);
  return settings ?? null;
}

export async function setSignupToken(
  token: string,
  maxUses: number,
  actorId: string,
  actorLabel: string
) {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7-day expiry

  await db
    .insert(signupSettings)
    .values({
      id: 1,
      token,
      maxUses,
      useCount: 0,
      tokenExpiresAt: expiresAt,
      updatedAt: new Date(),
      updatedBy: actorId,
    })
    .onConflictDoUpdate({
      target: signupSettings.id,
      set: {
        token,
        maxUses,
        useCount: 0,
        tokenExpiresAt: expiresAt,
        updatedAt: new Date(),
        updatedBy: actorId,
      },
    });

  await logAudit("settings.updated", {
    actorId,
    actorLabel,
    meta: { setting: "signup_token" },
  });
}
