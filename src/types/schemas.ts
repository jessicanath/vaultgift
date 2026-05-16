// src/types/schemas.ts — Zod validation schemas

import { z } from "zod";

// ── Auth ──────────────────────────────────────────────────────────────────────

export const SendOtpSchema = z.object({
  phone: z
    .string()
    .regex(/^\+234[0-9]{10}$/, "Phone must be a valid Nigerian number (+234XXXXXXXXXX)"),
});

export const VerifyOtpSchema = z.object({
  phone: z.string().regex(/^\+234[0-9]{10}$/),
  code: z.string().length(6, "OTP must be 6 digits").regex(/^\d{6}$/),
});

// ── Gift creation ─────────────────────────────────────────────────────────────

export const CreateGiftSchema = z.object({
  recipientPhone: z
    .string()
    .regex(/^\+234[0-9]{10}$/, "Recipient must be a valid Nigerian number"),
  amountNgn: z
    .number()
    .min(500, "Minimum gift amount is ₦500")
    .max(1_000_000, "Maximum gift amount is ₦1,000,000"),
  message: z.string().max(280, "Message must be 280 characters or less").optional(),
  unlockAt: z
    .string()
    .datetime()
    .refine((d) => new Date(d) > new Date(), "Unlock date must be in the future"),
});

export type CreateGiftInput = z.infer<typeof CreateGiftSchema>;

// ── Gift claim ────────────────────────────────────────────────────────────────

export const ClaimGiftSchema = z.object({
  claimToken: z.string().length(64, "Invalid claim token"),
  recipientStellarAddress: z
    .string()
    .regex(/^G[A-Z2-7]{55}$/, "Invalid Stellar public key"),
});

export type ClaimGiftInput = z.infer<typeof ClaimGiftSchema>;

// ── Paystack webhook ──────────────────────────────────────────────────────────

export const PaystackWebhookSchema = z.object({
  event: z.string(),
  data: z.object({
    id: z.number(),
    status: z.string(),
    reference: z.string(),
    amount: z.number(),
    currency: z.string(),
    paid_at: z.string().optional(),
    metadata: z.record(z.unknown()).optional(),
  }),
});

export type PaystackWebhookPayload = z.infer<typeof PaystackWebhookSchema>;
