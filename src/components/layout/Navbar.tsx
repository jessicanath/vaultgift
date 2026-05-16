"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/primitives";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="flex items-center justify-between border-b border-white/10 px-6 py-4">
      <Link href="/" className="text-xl font-bold gradient-text">
        Vaultgift
      </Link>
      <div className="flex items-center gap-4">
        {session ? (
          <>
            <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">
              Dashboard
            </Link>
            <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
              Sign out
            </Button>
          </>
        ) : (
          <>
            <Link href="/auth/login" className="text-sm text-gray-400 hover:text-white transition-colors">
              Sign in
            </Link>
            <Link href="/send">
              <Button size="sm">Send a Gift</Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
