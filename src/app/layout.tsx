import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Vaultgift — Time-locked cash gifts on Stellar",
  description:
    "Send money that stays completely hidden until a surprise unlock date. Built on Stellar Soroban.",
  keywords: ["stellar", "soroban", "gift", "usdc", "nigeria", "paystack"],
  openGraph: {
    title: "Vaultgift",
    description: "Time-locked cash gifts on the Stellar blockchain",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-gray-950 text-white antialiased">{children}</body>
    </html>
  );
}
