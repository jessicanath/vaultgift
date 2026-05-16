import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/paystack";
import { db } from "@/lib/db";
import { updateGiftStatus } from "@/server/services/gift.service";
import { PaystackWebhookSchema } from "@/types/schemas";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") ?? "";

  if (!(await verifyWebhookSignature(rawBody, signature))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const parsed = PaystackWebhookSchema.safeParse(JSON.parse(rawBody));
  if (!parsed.success) return NextResponse.json({ ok: true });

  const { event, data } = parsed.data;
  if (event === "charge.success" && data.status === "success") {
    const { rows } = await db.query(
      "SELECT id FROM gifts WHERE paystack_reference = $1",
      [data.reference]
    );
    if (rows[0]) await updateGiftStatus(rows[0].id, "funded");
  }

  return NextResponse.json({ ok: true });
}
