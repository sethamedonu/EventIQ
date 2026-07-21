import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  integer,
  serial,
  uuid,
  json,
  varchar,
  index,
} from "drizzle-orm/pg-core";

// Enums
export const appRoleEnum = pgEnum("app_role", [
  "admin",
  "registration_officer",
  "checkin_officer",
]);

export const registrationTypeEnum = pgEnum("registration_type", [
  "online",
  "walk_in",
]);

// Staff profiles
export const staffProfiles = pgTable("staff_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  displayName: varchar("display_name", { length: 120 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  role: appRoleEnum("role").notNull().default("registration_officer"),
  disabled: boolean("disabled").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Participants
export const participants = pgTable(
  "participants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    registrationNumber: varchar("registration_number", { length: 20 })
      .notNull()
      .unique(),
    fullName: varchar("full_name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    organisation: varchar("organisation", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 30 }),
    position: varchar("position", { length: 120 }),
    registrationType: registrationTypeEnum("registration_type")
      .notNull()
      .default("online"),
    checkedInAt: timestamp("checked_in_at"),
    checkedInBy: uuid("checked_in_by").references(() => staffProfiles.id, {
      onDelete: "set null",
    }),
    badgePrintCount: integer("badge_print_count").notNull().default(0),
    badgePrintedAt: timestamp("badge_printed_at"),
    deletedAt: timestamp("deleted_at"), // soft delete
    createdBy: uuid("created_by").references(() => staffProfiles.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    emailIdx: index("participants_email_idx").on(t.email),
    nameIdx: index("participants_name_idx").on(t.fullName),
    regNumIdx: index("participants_reg_num_idx").on(t.registrationNumber),
  })
);

// Event settings (single row)
export const eventSettings = pgTable("event_settings", {
  id: serial("id").primaryKey(),
  eventName: varchar("event_name", { length: 255 })
    .notNull()
    .default("Summit Event"),
  eventDate: timestamp("event_date"),
  venue: varchar("venue", { length: 255 }),
  logoUrl: text("logo_url"),
  primaryColor: varchar("primary_color", { length: 7 }).notNull().default("#000000"),
  accentColor: varchar("accent_color", { length: 7 }).notNull().default("#ffffff"),
  registrationOpen: boolean("registration_open").notNull().default(true),
  showQr: boolean("show_qr").notNull().default(true),
  showRegistrationNumber: boolean("show_registration_number")
    .notNull()
    .default(true),
  badgeLayout: varchar("badge_layout", { length: 20 }).notNull().default("standard"),
  badgeFontSize: integer("badge_font_size").notNull().default(14),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Signup settings (token-gated staff signup)
export const signupSettings = pgTable("signup_settings", {
  id: serial("id").primaryKey(),
  token: varchar("token", { length: 64 }), // longer, more secure than 6-digit
  tokenExpiresAt: timestamp("token_expires_at"),
  maxUses: integer("max_uses").notNull().default(1),
  useCount: integer("use_count").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  updatedBy: uuid("updated_by").references(() => staffProfiles.id, {
    onDelete: "set null",
  }),
});

// Audit logs
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    action: varchar("action", { length: 100 }).notNull(),
    entity: varchar("entity", { length: 50 }),
    entityId: uuid("entity_id"),
    actorId: uuid("actor_id").references(() => staffProfiles.id, {
      onDelete: "set null",
    }),
    actorLabel: varchar("actor_label", { length: 120 }),
    meta: json("meta").notNull().default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    createdAtIdx: index("audit_logs_created_at_idx").on(t.createdAt),
    actionIdx: index("audit_logs_action_idx").on(t.action),
  })
);

// Types
export type StaffProfile = typeof staffProfiles.$inferSelect;
export type NewStaffProfile = typeof staffProfiles.$inferInsert;
export type Participant = typeof participants.$inferSelect;
export type NewParticipant = typeof participants.$inferInsert;
export type EventSettings = typeof eventSettings.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
