import { z } from "zod";

export const createStaffSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z.string().min(2).max(120),
  role: z.enum(["admin", "registration_officer", "checkin_officer"]),
});

export const updateStaffRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["admin", "registration_officer", "checkin_officer"]),
});

export const setStaffDisabledSchema = z.object({
  userId: z.string().uuid(),
  disabled: z.boolean(),
});

export const signupTokenSchema = z.object({
  token: z
    .string()
    .min(8, "Token must be at least 8 characters")
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/, "Token must be alphanumeric"),
  maxUses: z.coerce.number().int().min(1).max(100).default(1),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
