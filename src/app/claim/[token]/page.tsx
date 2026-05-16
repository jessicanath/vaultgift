import { Metadata } from "next";
import ClaimGiftForm from "@/components/gift/ClaimGiftForm";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Claim Your Gift — Vaultgift",
};

interface Props {
  params: { token: string };
}

export default function ClaimPage({ params }: Props) {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[80vh] flex-col items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mb-4 text-6xl">🎁</div>
            <h1 className="text-3xl font-bold">You have a gift!</h1>
            <p className="mt-2 text-gray-400">Enter your Stellar address to claim your USDC.</p>
          </div>
          <div className="glass rounded-2xl p-8">
            <ClaimGiftForm claimToken={params.token} />
          </div>
        </div>
      </main>
    </>
  );
}
