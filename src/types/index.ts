// src/types/index.ts — shared TypeScript types for Vaultgift

export type GiftStatus =
  | "pending_payment"
  | "funded"
  | "unlocked"
  | "claimed"
  | "refunded"
  | "expired";

export interface User {
  id: string;
  phoneHash: string;
  displayName: string | null;
  stellarAddress: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Gift {
  id: string;
  senderId: string;
  recipientPhoneHash: string;
  amountNgn: number;
  amountUsdc: number | null;
  message: string | null;
  unlockAt: Date;
  expiresAt: Date;
  status: GiftStatus;
  // Stellar
  escrowContractId: string | null;
  stellarTxHash: string | null;
  claimTxHash: string | null;
  // Paystack
  paystackReference: string | null;
  paystackTxId: string | null;
  // Claim token
  claimToken: string | null;
  claimTokenExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OtpSession {
  id: string;
  phoneHash: string;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

// ── API response shapes ────────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: string;
  code?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ── Paystack ──────────────────────────────────────────────────────────────────

export interface PaystackInitResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    status: "success" | "failed" | "abandoned";
    reference: string;
    amount: number; // kobo
    currency: string;
    paid_at: string;
    metadata: Record<string, unknown>;
  };
}

// ── Stellar ───────────────────────────────────────────────────────────────────

export interface EscrowParams {
  senderAddress: string;
  recipientAddress: string;
  tokenAddress: string;
  amountStroops: bigint;
  unlockTimestamp: number;
}
