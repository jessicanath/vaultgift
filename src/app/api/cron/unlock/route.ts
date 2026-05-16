import { NextRequest, NextResponse } from "next/server";
import { verifyCronSecret } from "@/server/middleware/auth";
import { processUnlocks, processExpirations } from "@/server/services/scheduler.service";

export async function POST(req: NextRequest) {
  if (!verifyCronSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [unlocks, expirations] = await Promise.all([processUnlocks(), processExpirations()]);
  return NextResponse.json({
    ok: true,
    data: { unlocked: unlocks.processed, expired: expirations.expired, errors: unlocks.errors },
  });
}
