import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { toE164Oman } from "./phone";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        phone: { label: "رقم الجوال", type: "text" },
        password: { label: "كلمة المرور", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.password) return null;

        const normalizedPhone = toE164Oman(credentials.phone);
        const user = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
        if (!user) return null;

        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) return null;

        // Deliberately NOT rejected here — throwing in authorize() only ever
        // surfaces NextAuth's generic "CredentialsSignin" to the client, not
        // our actual message. Instead isBanned/banReason ride along on the
        // session (below) and the login page itself signs the user back out
        // with the real reason the instant it sees them. Every other
        // authenticated route is already blocked regardless via
        // resolveUserId, so a banned user never gets more than this.
        return {
          id: user.id, name: user.name, email: user.email, phone: user.phone,
          isAdmin: user.isAdmin, isBanned: user.isBanned, banReason: user.banReason,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = (user as any).id;
        token.phone = (user as any).phone;
        // Only set at sign-in — an isAdmin flag flipped in the DB while a
        // session is already live won't show up here until the next login,
        // but that's fine: it only controls whether the "لوحة التحكم" link
        // is shown, not the actual /admin gate, which re-checks the DB fresh
        // on every request regardless of this claim.
        token.isAdmin = (user as any).isAdmin;
        token.isBanned = (user as any).isBanned;
        token.banReason = (user as any).banReason;
      }
      if (trigger === "update" && session?.name) token.name = session.name;
      if (trigger === "update" && session?.phone) token.phone = session.phone;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).phone = token.phone as string;
        (session.user as any).isAdmin = token.isAdmin as boolean;
        (session.user as any).isBanned = token.isBanned as boolean;
        (session.user as any).banReason = token.banReason as string | null;
        session.user.name = token.name as string;
      }
      return session;
    },
  },
};
