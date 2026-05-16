// src/lib/paystack.ts — Paystack API client

import axios from "axios";
import type { PaystackInitResponse, PaystackVerifyResponse } from "@/types";

const BASE = "https://api.paystack.co";

function headers() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

/** Initialise a Paystack transaction and return the checkout URL. */
export async function initializeTransaction(params: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<PaystackInitResponse> {
  const { data } = await axios.post<PaystackInitResponse>(
    `${BASE}/transaction/initialize`,
    {
      email: params.email,
      amount: params.amountKobo,
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    },
    { headers: headers() }
  );
  return data;
}

/** Verify a Paystack transaction by reference. */
export async function verifyTransaction(reference: string): Promise<PaystackVerifyResponse> {
  const { data } = await axios.get<PaystackVerifyResponse>(
    `${BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: headers() }
  );
  return data;
}

/** Verify the Paystack webhook HMAC-SHA512 signature. */
export async function verifyWebhookSignature(
  rawBody: string,
  signature: string
): Promise<boolean> {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET;
  if (!secret) return false;

  const { createHmac } = await import("crypto");
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  return expected === signature;
}
