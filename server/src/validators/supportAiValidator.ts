import { z } from "zod";

export const askSupportSchema = z.object({
  message: z
    .string()
    .trim()
    .max(4000, "Message cannot exceed 4000 characters")
    .default(""),
  ticketId: z.string().trim().optional(),
  imageBase64: z.string().optional(),
  mimeType: z.string().optional(),
  channel: z.enum(["chat", "voice_call"]).optional().default("chat"),
});
