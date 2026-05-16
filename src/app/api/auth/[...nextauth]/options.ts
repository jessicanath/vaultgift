import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { hashPhone, verifyOtp } from "@/lib/auth";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/auth/login" },
  providers: [
    CredentialsProvider({
      name: "Phone OTP",
      credentials: {
        phone: { label: "Phone", type: "tel" },
        code: { label: "OTP Code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.code) return null;
        const phoneHash = hashPhone(credentials.phone);

        const { rows } = await db.query(
          `SELECT * FROM otp_sessions
           WHERE phone_hash = $1 AND expires_at > NOW() AND used = FALSE AND attempts < 5
           ORDER BY created_at DESC LIMIT 1`,
          [phoneHash]
        );
        const session = rows[0];
        if (!session) return null;

        await db.query("UPDATE otp_sessions SET attempts = attempts + 1 WHERE id = $1", [session.id]);
        const valid = await verifyOtp(credentials.code, session.code_hash);
        if (!valid) return null;

        await db.query("UPDATE otp_sessions SET used = TRUE WHERE id = $1", [session.id]);

        const { rows: users } = await db.query(
          `INSERT INTO users (phone_hash) VALUES ($1)
           ON CONFLICT (phone_hash) DO UPDATE SET updated_at = NOW()
           RETURNING id, display_name`,
          [phoneHash]
        );
        const user = users[0];
        return { id: user.id, name: user.display_name ?? "Vaultgift User" };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user) (session.user as { id?: string }).id = token.id as string;
      return session;
    },
  },
};
