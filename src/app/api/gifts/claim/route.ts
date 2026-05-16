import { NextRequest, NextResponse } from "next/server";
import { getGiftByClaimToken, claimGift } from "@/server/services/claim.service";
import { ClaimGiftSchema } from "@/types/schemas";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = ClaimGiftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { claimToken, recipientStellarAddress } = parsed.data;
  const gift = await getGiftByClaimToken(claimToken);

  if (!gift) return NextResponse.json({ ok: false, error: "Gift not found" }, { status: 404 });
  if (gift.status !== "unlocked") {
    return NextResponse.json(
      { ok: false, error: `Gift is not claimable (status: ${gift.status})` },
      { status: 409 }
    );
  }

  try {
    const txHash = await claimGift(gift, recipientStellarAddress);
    return NextResponse.json({ ok: true, data: { txHash } });
  } catch (err) {
    console.error("[api/gifts/claim]", err);
    return NextResponse.json({ ok: false, error: "Claim failed" }, { status: 500 });
  }
}
