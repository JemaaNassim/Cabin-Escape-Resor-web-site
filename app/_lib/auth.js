import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { createGuest, getGuest } from "./data-service";

const authConfig = {
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    authorized({ auth, request }) {
      return !!auth?.user;
    },
    async signIn({ user, account, profile }) {
      try {
        const existingGuest = await getGuest(user.email);

        if (!existingGuest) {
          await createGuest({ email: user.email, fullName: user.name });
          // Small delay to ensure DB consistency before session callback
          await new Promise((resolve) => setTimeout(resolve, 100));
        }

        return true;
      } catch (err) {
        console.error("signIn callback error:", err);
        return false;
      }
    },
    async session({ session, user }) {
      // Retry getGuest a few times in case of replication lag
      let guest = null;
      for (let i = 0; i < 3; i++) {
        guest = await getGuest(session.user.email);
        if (guest) break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      if (!guest) {
        console.error("Guest not found for email:", session.user.email);
        throw new Error("Guest profile not found. Please try signing in again.");
      }

      session.user.guestId = guest.id;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};

export const {
  auth,
  signIn,
  signOut,
  handlers: { GET, POST },
} = NextAuth(authConfig);
