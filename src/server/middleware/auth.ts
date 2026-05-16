// src/server/middleware/auth.ts — Session validation helpers

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { NextRequest, NextResponse } from "next/server";

/** Returns the current session user or null. */
export async function getSession() {
  return getServerSession(authOptions);
}

/** Middleware helper: returns 401 if not authenticated. */
export async function requireAuth(
  req: NextRequest
): Promise<{ userId: string } | NextResponse> {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  return { userId: session.user.id as string };
}

/** Verify the cron secret header. */
export function verifyCronSecret(req: NextRequest): boolean {
  const secret = req.headers.get("x-cron-secret");
  return secret === process.env.CRON_SECRET;
}
