import NextAuth from "next-auth";
import type { AuthOptions } from "next-auth";
import type { Adapter } from "next-auth/adapters";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";

// Build providers list conditionally so missing OAuth env vars don't crash dev
const providerList: AuthOptions["providers"] = [
  Credentials({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(creds) {
      if (!creds?.email || !creds.password) return null;
      const user = await prisma.user.findUnique({
        where: { email: creds.email },
      });
      if (!user?.passwordHash) return null;
      const ok = await compare(creds.password, user.passwordHash);
      return ok ? user : null;
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providerList.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}
if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providerList.push(
    GitHub({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    })
  );
}

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  session: { strategy: "jwt" },
  providers: providerList,
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      return true;
    },
    async redirect({ url, baseUrl }) {
      // If user is redirecting from a callback URL, use it
      if (url.startsWith(baseUrl)) {
        return url;
      }
      // If there's a callbackUrl in the URL, use it
      if (url.includes("callbackUrl=")) {
        const callbackUrl = new URL(url).searchParams.get("callbackUrl");
        if (callbackUrl && callbackUrl.startsWith("/")) {
          return `${baseUrl}${callbackUrl}`;
        }
      }
      // Default redirect to chat after successful authentication
      return `${baseUrl}/chat`;
    },
    async jwt({ token, user }) {
      // Persist the user ID to the token right after signin
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      // Send properties to the client
      if (token && session.user) {
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
};

// NextAuth v4 style export for App Router
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
