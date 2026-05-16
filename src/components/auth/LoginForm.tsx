"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui/primitives";

export default function LoginForm() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error); return; }
      setStep("otp");
    } catch {
      setError("Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await signIn("credentials", { phone, code, redirect: false });
    setLoading(false);
    if (result?.error) { setError("Invalid or expired code."); return; }
    router.push("/dashboard");
  }

  if (step === "otp") {
    return (
      <form onSubmit={verifyOtp} className="flex flex-col gap-4">
        <p className="text-sm text-gray-400">Enter the 6-digit code sent to {phone}</p>
        <Input
          id="code"
          label="Verification code"
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">Verify</Button>
        <button type="button" onClick={() => setStep("phone")} className="text-xs text-gray-500 hover:text-white">
          ← Change number
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={sendOtp} className="flex flex-col gap-4">
      <Input
        id="phone"
        label="Phone number"
        type="tel"
        placeholder="+2348012345678"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <Button type="submit" loading={loading} className="w-full">Send Code</Button>
    </form>
  );
}
