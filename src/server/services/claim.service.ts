// src/server/services/claim.service.ts — Gift claim logic

import { db } from "@/lib/db";
import { getPlatformKeypair, invokeContract, addressToScVal } from "@/lib/stellar";
import { updateGiftStatus } from "./gift.service";
import type { Gift } from "@/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToGift(r: any): Gift {
  return {
    id: r.id, senderId: r.sender_id, recipientPhoneHash: r.recipient_phone_hash,
    amountNgn: Number(r.amount_ngn), amountUsdc: r.amount_usdc != null ? Number(r.amount_usdc) : null,
    message: r.message, unlockAt: r.unlock_at, expiresAt: r.expires_at, status: r.status,
    escrowContractId: r.escrow_contract_id, stellarTxHash: r.stellar_tx_hash,
    claimTxHash: r.claim_tx_hash, paystackReference: r.paystack_reference,
    paystackTxId: r.paystack_tx_id, claimToken: r.claim_token,
    claimTokenExpiresAt: r.claim_token_expires_at, createdAt: r.created_at, updatedAt: r.updated_at,
  };
}

export async function getGiftByClaimToken(token: string): Promise<Gift | null> {
  const { rows } = await db.query("SELECT * FROM gifts WHERE claim_token = $1", [token]);
  return rows[0] ? rowToGift(rows[0]) : null;
}

export async function claimGift(gift: Gift, recipientStellarAddress: string): Promise<string> {
  if (gift.status !== "unlocked") throw new Error(`Gift is not unlocked (status: ${gift.status})`);
  if (!gift.escrowContractId) throw new Error("Gift has no escrow contract");

  const platform = getPlatformKeypair();
  const txHash = await invokeContract(
    gift.escrowContractId,
    "claim",
    [addressToScVal(recipientStellarAddress)],
    platform
  );

  await updateGiftStatus(gift.id, "claimed", { claimTxHash: txHash });
  return txHash;
}
