// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import CognitoProvider from "next-auth/providers/cognito";

export const authOptions = {
  providers: [
    CognitoProvider({
      clientId: process.env.COGNITO_CLIENT_ID!,
      clientSecret: process.env.COGNITO_CLIENT_SECRET!,
      issuer: process.env.COGNITO_ISSUER,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.idToken = account.id_token;
      }
      return token;
    },
    async session({ session, token }) {
      // @ts-ignore - we're adding custom properties
      session.accessToken = token.accessToken;
      // @ts-ignore
      session.idToken = token.idToken;
      return session;
    },
    async redirect({ url, baseUrl }) {
      return url === baseUrl ? `${baseUrl}/experiments` : url;
    },
  },
  debug: process.env.NODE_ENV === "development",
};

// Create NextAuth handler
const handler = NextAuth(authOptions);

// Export the GET and POST functions for API routes
export { handler as GET, handler as POST };