import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPhone, hashOtp } from "@/lib/auth";
import { sendOtp } from "@/lib/termii";
import { redis } from "@/lib/redis";
import { SendOtpSchema } from "@/types/schemas";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = SendOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { phone } = parsed.data;
  const phoneHash = hashPhone(phone);

  // Rate limit: 3 OTPs per minute
  const rlKey = `otp:rl:${phoneHash}`;
  const count = await redis.incr(rlKey);
  if (count === 1) await redis.expire(rlKey, 60);
  if (count > 3) {
    return NextResponse.json({ ok: false, error: "Too many requests. Wait before retrying." }, { status: 429 });
  }

  const code = await sendOtp(phone);
  const codeHash = await hashOtp(code);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.query(
    "INSERT INTO otp_sessions (phone_hash, code_hash, expires_at) VALUES ($1, $2, $3)",
    [phoneHash, codeHash, expiresAt]
  );

  return NextResponse.json({ ok: true, data: { message: "OTP sent" } });
}
