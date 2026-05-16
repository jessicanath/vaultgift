// src/lib/termii.ts — Termii SMS client for OTP delivery

import axios from "axios";

const BASE = "https://api.ng.termii.com/api";

/** Send an OTP via Termii SMS. */
export async function sendSms(to: string, message: string): Promise<void> {
  const apiKey = process.env.TERMII_API_KEY;
  if (!apiKey) throw new Error("TERMII_API_KEY is not set");

  await axios.post(`${BASE}/sms/send`, {
    to,
    from: process.env.TERMII_SENDER_ID ?? "Vaultgift",
    sms: message,
    type: "plain",
    channel: "dnd",
    api_key: apiKey,
  });
}

/** Send a 6-digit OTP code via SMS. Returns the code (for storage). */
export async function sendOtp(phone: string): Promise<string> {
  const code = Math.floor(100_000 + Math.random() * 900_000).toString();
  const message = `Your Vaultgift verification code is: ${code}. Valid for 10 minutes. Do not share.`;
  await sendSms(phone, message);
  return code;
}

/** Send a gift unlock notification. */
export async function sendUnlockNotification(phone: string, senderName: string): Promise<void> {
  const message = `🎁 You have a gift from ${senderName} on Vaultgift! Open your app to claim it.`;
  await sendSms(phone, message);
}
