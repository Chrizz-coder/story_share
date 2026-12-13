import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { randomUUID } from "node:crypto";

const providers: NextAuthOptions["providers"] = [];
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  );
}
// Each local sign-in gets a fresh, unselectable identity.
if (
  process.env.NODE_ENV === "development" &&
  process.env.STORY_SANDBOX === "1" &&
  process.env.NEXTAUTH_SECRET
) {
  providers.push(
    Credentials({
      name: "Local studio",
      credentials: {},
      async authorize() {
        return { id: "fixture-" + randomUUID(), name: "Test creator" };
      },
    }),
  );
}
export const authOptions: NextAuthOptions = {
  providers,
  session: { strategy: "jwt" },
  callbacks: {
    async session({ session, token }) {
      if (session.user) Object.assign(session.user, { id: token.sub });
      return session;
    },
  },
};
