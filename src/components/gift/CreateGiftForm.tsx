"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui/primitives";

export default function CreateGiftForm() {
  const [form, setForm] = useState({
    recipientPhone: "",
    amountNgn: "",
    message: "",
    unlockAt: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientPhone: form.recipientPhone,
          amountNgn: Number(form.amountNgn),
          message: form.message || undefined,
          unlockAt: new Date(form.unlockAt).toISOString(),
        }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error); return; }
      // Redirect to Paystack checkout
      window.location.href = json.data.checkoutUrl;
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        id="recipientPhone"
        label="Recipient phone (+234XXXXXXXXXX)"
        type="tel"
        placeholder="+2348012345678"
        value={form.recipientPhone}
        onChange={set("recipientPhone")}
        required
      />
      <Input
        id="amountNgn"
        label="Amount (₦)"
        type="number"
        min={500}
        max={1000000}
        placeholder="5000"
        value={form.amountNgn}
        onChange={set("amountNgn")}
        required
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="text-sm font-medium text-gray-300">
          Message (optional)
        </label>
        <textarea
          id="message"
          rows={3}
          maxLength={280}
          placeholder="Happy birthday! 🎂"
          value={form.message}
          onChange={set("message")}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:border-brand-500 resize-none"
        />
      </div>
      <Input
        id="unlockAt"
        label="Unlock date & time"
        type="datetime-local"
        value={form.unlockAt}
        onChange={set("unlockAt")}
        required
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <Button type="submit" size="lg" loading={loading} className="w-full">
        Continue to Payment →
      </Button>
    </form>
  );
}
