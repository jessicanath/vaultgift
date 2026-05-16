import { Metadata } from "next";
import CreateGiftForm from "@/components/gift/CreateGiftForm";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Send a Gift — Vaultgift",
  description: "Send a time-locked cash gift on Stellar",
};

export default function SendPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-lg px-4 py-12">
        <h1 className="mb-2 text-3xl font-bold">Send a Gift</h1>
        <p className="mb-8 text-gray-400">
          Choose an amount, set a surprise unlock date, and we&apos;ll lock it on-chain.
        </p>
        <CreateGiftForm />
      </main>
    </>
  );
}
