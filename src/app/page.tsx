import Link from "next/link";
import { Gift, Lock, Zap, Shield } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <span className="text-xl font-bold gradient-text">Vaultgift</span>
        <div className="flex gap-4">
          <Link href="/auth/login" className="text-sm text-gray-400 hover:text-white transition-colors">
            Sign in
          </Link>
          <Link
            href="/send"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium hover:bg-brand-500 transition-colors"
          >
            Send a Gift
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-sm text-brand-300">
          <Zap className="h-3.5 w-3.5" />
          Built on Stellar Soroban
        </div>

        <h1 className="mb-6 max-w-3xl text-5xl font-bold leading-tight md:text-6xl">
          Cash gifts that{" "}
          <span className="gradient-text">unlock on the perfect day</span>
        </h1>

        <p className="mb-10 max-w-xl text-lg text-gray-400">
          Send money that stays completely hidden until a surprise unlock date. Powered by
          time-locked USDC escrow on the Stellar blockchain.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Link
            href="/send"
            className="rounded-xl gradient-brand px-8 py-3.5 text-base font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
          >
            Send a Gift →
          </Link>
          <Link
            href="/auth/login"
            className="rounded-xl border border-white/20 px-8 py-3.5 text-base font-semibold hover:bg-white/5 transition-colors"
          >
            Claim a Gift
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 bg-gray-900/50">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-12 text-center text-3xl font-bold">How it works</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Gift,
                title: "Send a gift",
                desc: "Choose an amount in NGN, set a surprise unlock date, and add a personal message.",
              },
              {
                icon: Lock,
                title: "Locked on-chain",
                desc: "Your NGN is converted to USDC and locked in a Soroban smart contract until the unlock date.",
              },
              {
                icon: Zap,
                title: "Recipient claims",
                desc: "On the unlock date, the recipient gets notified and can claim their USDC instantly.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass rounded-2xl p-6">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/20">
                  <Icon className="h-6 w-6 text-brand-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{title}</h3>
                <p className="text-sm text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stellar ecosystem callout */}
      <section className="px-6 py-16 text-center">
        <div className="mx-auto max-w-2xl">
          <Shield className="mx-auto mb-4 h-10 w-10 text-brand-400" />
          <h2 className="mb-4 text-2xl font-bold">Secured by Stellar</h2>
          <p className="text-gray-400">
            USDC on Stellar ensures gift value is preserved. Soroban smart contracts enforce
            time-locking with no middleman. Near-zero fees mean more money reaches recipients.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-500">
        <p>
          © {new Date().getFullYear()} Vaultgift · Built on{" "}
          <a href="https://stellar.org" className="text-brand-400 hover:underline" target="_blank" rel="noreferrer">
            Stellar
          </a>{" "}
          ·{" "}
          <a href="https://github.com/vaultgift/vaultgift" className="hover:underline" target="_blank" rel="noreferrer">
            Open Source
          </a>
        </p>
      </footer>
    </main>
  );
}
