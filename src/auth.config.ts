import type { NextAuthConfig } from "next-auth"

export const authConfig = {
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                // Add custom fields to token
                // @ts-ignore
                token.role = user.role
                // @ts-ignore
                token.mustChangePassword = user.mustChangePassword
            }
            return token
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string
                // @ts-ignore
                session.user.role = token.role as string
                // @ts-ignore
                session.user.mustChangePassword = token.mustChangePassword as boolean
            }
            return session
        },
    },
    pages: {
        signIn: '/auth/cancer-access',
    },
    providers: [], // Configured in auth.ts
} satisfies NextAuthConfig
