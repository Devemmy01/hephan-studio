import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { createHash, timingSafeEqual } from "crypto";

// Best-effort brute-force throttle. State is per server instance (serverless
// instances don't share memory), so this slows guessing rather than stopping a
// distributed attack; pair it with a strong ADMIN_PASSWORD or ADMIN_PASSWORD_HASH.
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function throttleKey(headers: unknown, username: string) {
  const h = (headers ?? {}) as Record<string, string | string[] | undefined>;
  const fwd = h["x-forwarded-for"];
  const ip = (Array.isArray(fwd) ? fwd[0] : fwd)?.split(",")[0]?.trim() || "unknown";
  return `${ip}|${username.toLowerCase()}`;
}

function isLocked(key: string) {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else entry.count += 1;
  if (attempts.size > 500) {
    for (const [k, v] of attempts) if (v.resetAt < now) attempts.delete(k);
  }
}

function safeEqual(a: string, b: string) {
  const da = createHash("sha256").update(a).digest();
  const db = createHash("sha256").update(b).digest();
  return timingSafeEqual(da, db);
}

async function passwordMatches(input: string) {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) return bcrypt.compare(input, hash);
  const plain = process.env.ADMIN_PASSWORD;
  return plain ? safeEqual(input, plain) : false;
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Admin Login",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "admin" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const adminUsername = process.env.ADMIN_USERNAME;
        if (!adminUsername || !(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD)) {
          return null;
        }
        const username = credentials?.username ?? "";
        const password = credentials?.password ?? "";
        const key = throttleKey(req?.headers, username);
        if (isLocked(key)) return null;

        // Run both checks every time so timing doesn't reveal which one failed.
        const userOk = safeEqual(username, adminUsername);
        const passOk = await passwordMatches(password);
        if (userOk && passOk) {
          attempts.delete(key);
          return { id: "1", name: "Admin", email: "admin@hephanstudio.com" };
        }
        recordFailure(key);
        return null;
      },
    }),
  ],
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id: string }).id = token.id as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
