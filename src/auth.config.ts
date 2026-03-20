import type { NextAuthConfig } from "next-auth"

export const authConfig = {
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({ token, user, trigger, session: updateSession }) {
            if (user) {
                token.id = user.id
                // Add custom fields to token
                // @ts-ignore
                token.role = user.role
                // @ts-ignore
                token.mustChangePassword = user.mustChangePassword
                // @ts-ignore
                token.patientId = user.patientId
            }
            
            if (trigger === "update" && updateSession?.user) {
                // @ts-ignore
                if (updateSession.user.mustChangePassword !== undefined) {
                    // @ts-ignore
                    token.mustChangePassword = updateSession.user.mustChangePassword;
                }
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
                // @ts-ignore
                session.user.patientId = token.patientId as string
            }
            return session
        },
        async authorized({ auth, request: { nextUrl } }) {
            const user = auth?.user;
            const isLoggedIn = !!user;
            
            // Allow public access to certain pages if needed, but here we handle post-login redirects
            if (isLoggedIn && nextUrl.pathname === '/auth/cancer-access') {
                // @ts-ignore
                const role = user.role as string;
                switch (role) {
                    case "DOCTOR": return Response.redirect(new URL("/doctor/dashboard", nextUrl));
                    case "NURSE": return Response.redirect(new URL("/nurse/dashboard", nextUrl));
                    case "LAB_OWNER": return Response.redirect(new URL("/lab/dashboard", nextUrl));
                    case "PATIENT": return Response.redirect(new URL("/", nextUrl)); // Or patient dashboard
                }
            }
            return true;
        },
    },
    pages: {
        signIn: '/auth/cancer-access',
    },
    providers: [], // Configured in auth.ts
} satisfies NextAuthConfig
