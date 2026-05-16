// src/lib/auth.ts — Phone hashing and OTP helpers

import { createHash } from "crypto";
import bcrypt from "bcryptjs";

/** Deterministically hash a phone number for storage. */
export function hashPhone(phone: string): string {
  return createHash("sha256").update(phone.trim().toLowerCase()).digest("hex");
}

/** Hash an OTP code for secure storage. */
export async function hashOtp(code: string): Promise<string> {
  return bcrypt.hash(code, 10);
}

/** Verify an OTP code against its stored hash. */
export async function verifyOtp(code: string, hash: string): Promise<boolean> {
  return bcrypt.compare(code, hash);
}

/** Generate a cryptographically secure claim token. */
export function generateClaimToken(): string {
  const { randomBytes } = require("crypto") as typeof import("crypto");
  return randomBytes(32).toString("hex");
}
