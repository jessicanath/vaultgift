// src/server/services/gift.service.ts — Core gift business logic

import { db } from "@/lib/db";
import { hashPhone, generateClaimToken } from "@/lib/auth";
import { initializeTransaction } from "@/lib/paystack";
import { ngnToKobo } from "@/lib/format";
import type { Gift, GiftStatus } from "@/types";
import type { CreateGiftInput } from "@/types/schemas";
import { randomUUID } from "crypto";

// pg returns snake_case — map to camelCase Gift type
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToGift(r: any): Gift {
  return {
    id: r.id,
    senderId: r.sender_id,
    recipientPhoneHash: r.recipient_phone_hash,
    amountNgn: Number(r.amount_ngn),
    amountUsdc: r.amount_usdc != null ? Number(r.amount_usdc) : null,
    message: r.message,
    unlockAt: r.unlock_at,
    expiresAt: r.expires_at,
    status: r.status,
    escrowContractId: r.escrow_contract_id,
    stellarTxHash: r.stellar_tx_hash,
    claimTxHash: r.claim_tx_hash,
    paystackReference: r.paystack_reference,
    paystackTxId: r.paystack_tx_id,
    claimToken: r.claim_token,
    claimTokenExpiresAt: r.claim_token_expires_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function createGift(
  senderId: string,
  input: CreateGiftInput
): Promise<{ gift: Gift; checkoutUrl: string }> {
  const recipientPhoneHash = hashPhone(input.recipientPhone);
  const claimToken = generateClaimToken();
  const unlockAt = new Date(input.unlockAt);
  const expiresAt = new Date(unlockAt.getTime() + 30 * 24 * 60 * 60 * 1000);
  const paystackReference = `LG-${randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase()}`;

  const { rows } = await db.query(
    `INSERT INTO gifts
       (sender_id, recipient_phone_hash, amount_ngn, message, unlock_at, expires_at,
        claim_token, paystack_reference)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING *`,
    [senderId, recipientPhoneHash, input.amountNgn, input.message ?? null,
     unlockAt, expiresAt, claimToken, paystackReference]
  );

  const gift = rowToGift(rows[0]);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const paystackRes = await initializeTransaction({
    email: `gift-${gift.id}@vaultgift.app`,
    amountKobo: ngnToKobo(input.amountNgn),
    reference: paystackReference,
    callbackUrl: `${appUrl}/api/payments/callback`,
    metadata: { gift_id: gift.id, sender_id: senderId },
  });

  return { gift, checkoutUrl: paystackRes.data.authorization_url };
}

export async function getGiftById(id: string): Promise<Gift | null> {
  const { rows } = await db.query("SELECT * FROM gifts WHERE id = $1", [id]);
  return rows[0] ? rowToGift(rows[0]) : null;
}

export async function getGiftsBySender(senderId: string): Promise<Gift[]> {
  const { rows } = await db.query(
    "SELECT * FROM gifts WHERE sender_id = $1 ORDER BY created_at DESC",
    [senderId]
  );
  return rows.map(rowToGift);
}

export async function getGiftsByRecipient(phoneHash: string): Promise<Gift[]> {
  const { rows } = await db.query(
    `SELECT * FROM gifts WHERE recipient_phone_hash = $1
     AND status IN ('funded','unlocked','claimed') ORDER BY created_at DESC`,
    [phoneHash]
  );
  return rows.map(rowToGift);
}

export async function updateGiftStatus(
  id: string,
  status: GiftStatus,
  extra?: Partial<Pick<Gift, "stellarTxHash" | "claimTxHash" | "amountUsdc" | "escrowContractId">>
): Promise<void> {
  const sets: string[] = ["status = $2", "updated_at = NOW()"];
  const values: unknown[] = [id, status];
  let i = 3;

  if (extra?.stellarTxHash !== undefined) { sets.push(`stellar_tx_hash = $${i++}`); values.push(extra.stellarTxHash); }
  if (extra?.claimTxHash !== undefined)   { sets.push(`claim_tx_hash = $${i++}`);   values.push(extra.claimTxHash); }
  if (extra?.amountUsdc !== undefined)    { sets.push(`amount_usdc = $${i++}`);      values.push(extra.amountUsdc); }
  if (extra?.escrowContractId !== undefined) { sets.push(`escrow_contract_id = $${i++}`); values.push(extra.escrowContractId); }

  await db.query(`UPDATE gifts SET ${sets.join(", ")} WHERE id = $1`, values);
}
