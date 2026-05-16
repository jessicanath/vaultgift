"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui/primitives";

export default function ClaimGiftForm({ claimToken }: { claimToken: string }) {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/gifts/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimToken, recipientStellarAddress: address }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error); return; }
      setTxHash(json.data.txHash);
    } catch {
      setError("Claim failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (txHash) {
    return (
      <div className="text-center">
        <div className="mb-4 text-4xl">🎉</div>
        <h2 className="mb-2 text-xl font-bold">Gift claimed!</h2>
        <p className="mb-4 text-sm text-gray-400">USDC has been sent to your Stellar address.</p>
        <a
          href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-brand-400 hover:underline"
        >
          View on Stellar Expert →
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        id="stellarAddress"
        label="Your Stellar address"
        placeholder="GABC..."
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        required
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <Button type="submit" size="lg" loading={loading} className="w-full">
        Claim Gift
      </Button>
    </form>
  );
}
