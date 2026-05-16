import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import Navbar from "@/components/layout/Navbar";
import GiftList from "@/components/gift/GiftList";

export const metadata: Metadata = {
  title: "Dashboard — Vaultgift",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Your Gifts</h1>
            <p className="text-sm text-gray-400">Sent and received gifts</p>
          </div>
          <a
            href="/send"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium hover:bg-brand-500 transition-colors"
          >
            + Send Gift
          </a>
        </div>
        <GiftList />
      </main>
    </>
  );
}
