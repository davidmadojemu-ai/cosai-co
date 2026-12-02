import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, { message: "Enter your email address" })
  .max(255, { message: "That email is too long" })
  .email({ message: "Enter a valid email address" });

export const waitlistInputSchema = z.object({
  email: emailSchema,
  source: z.string().trim().max(40).default("website"),
});

// Public responses must not reveal whether an email was already registered.
export type WaitlistResult = { status: "accepted" };

export const contactInputSchema = z.object({
  name: z.string().trim().min(1, { message: "Enter your name" }).max(100),
  email: emailSchema,
  message: z
    .string()
    .trim()
    .min(10, { message: "Tell us a little more (10+ characters)" })
    .max(2000, { message: "Keep it under 2000 characters" }),
});

export type ContactInput = z.infer<typeof contactInputSchema>;
