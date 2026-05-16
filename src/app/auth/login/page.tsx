import { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sign In — Vaultgift",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 block text-center text-2xl font-bold gradient-text">
          Vaultgift
        </Link>
        <div className="glass rounded-2xl p-8">
          <h1 className="mb-2 text-xl font-bold">Sign in</h1>
          <p className="mb-6 text-sm text-gray-400">
            Enter your Nigerian phone number to receive a one-time code.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
