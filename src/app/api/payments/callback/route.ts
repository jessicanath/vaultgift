import { NextRequest, NextResponse } from "next/server";
import { verifyTransaction } from "@/lib/paystack";
import { db } from "@/lib/db";
import { updateGiftStatus } from "@/server/services/gift.service";

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference");
  if (!reference) return NextResponse.redirect(new URL("/dashboard?error=missing_ref", req.url));

  try {
    const result = await verifyTransaction(reference);
    if (result.data.status !== "success") {
      return NextResponse.redirect(new URL("/dashboard?error=payment_failed", req.url));
    }
    const { rows } = await db.query("SELECT id FROM gifts WHERE paystack_reference = $1", [reference]);
    if (rows[0]) await updateGiftStatus(rows[0].id, "funded");
    return NextResponse.redirect(new URL("/dashboard?success=funded", req.url));
  } catch {
    return NextResponse.redirect(new URL("/dashboard?error=verify_failed", req.url));
  }
}
