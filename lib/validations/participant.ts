import { z } from "zod";

export const registerParticipantSchema = z.object({
  fullName: z
    .string()
    .min(2, "Full name must be at least 2 characters")
    .max(255)
    .transform((v) => v.trim()),
  email: z.string().email("Invalid email address").toLowerCase(),
  organisation: z
    .string()
    .min(2, "Organisation must be at least 2 characters")
    .max(255)
    .transform((v) => v.trim()),
  phone: z.string().max(30).optional().or(z.literal("")),
  position: z.string().max(120).optional().or(z.literal("")),
});

export const editParticipantSchema = registerParticipantSchema.extend({
  id: z.string().uuid(),
});

export const walkInSchema = registerParticipantSchema;

export type RegisterParticipantInput = z.infer<typeof registerParticipantSchema>;
export type EditParticipantInput = z.infer<typeof editParticipantSchema>;
