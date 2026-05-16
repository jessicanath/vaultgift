"use client";

import { useEffect, useState } from "react";
import GiftCard from "./GiftCard";
import type { Gift } from "@/types";

export default function GiftList() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gifts")
      .then((r) => r.json())
      .then((j) => { if (j.ok) setGifts(j.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500 text-sm">Loading gifts…</p>;
  if (!gifts.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center">
        <p className="text-gray-500">No gifts yet.</p>
        <a href="/send" className="mt-3 inline-block text-sm text-brand-400 hover:underline">
          Send your first gift →
        </a>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {gifts.map((g) => <GiftCard key={g.id} gift={g} />)}
    </div>
  );
}
