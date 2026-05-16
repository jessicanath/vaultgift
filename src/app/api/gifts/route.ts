import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/server/middleware/auth";
import { createGift, getGiftsBySender } from "@/server/services/gift.service";
import { CreateGiftSchema } from "@/types/schemas";

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  const body = await req.json().catch(() => null);
  const parsed = CreateGiftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
  }

  try {
    const result = await createGift(auth.userId, parsed.data);
    return NextResponse.json({ ok: true, data: result }, { status: 201 });
  } catch (err) {
    console.error("[api/gifts POST]", err);
    return NextResponse.json({ ok: false, error: "Failed to create gift" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const gifts = await getGiftsBySender(auth.userId);
    return NextResponse.json({ ok: true, data: gifts });
  } catch (err) {
    console.error("[api/gifts GET]", err);
    return NextResponse.json({ ok: false, error: "Failed to fetch gifts" }, { status: 500 });
  }
}
