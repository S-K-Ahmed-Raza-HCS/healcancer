import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import NextAuth from 'next-auth'
import { authConfig } from './auth.config'

const { auth } = NextAuth(authConfig)

const isProtectedRoute = createRouteMatcher(['/dashboard(.*)'])
const isDoctorRoute = createRouteMatcher(['/doctor(.*)'])

export default clerkMiddleware(async (authObj, request) => {
    // 1. Protect Admin Dashboard with Clerk
    if (isProtectedRoute(request)) {
        await authObj.protect()
    }

    // 2. Protect Doctor Routes with NextAuth
    if (isDoctorRoute(request)) {
        // Skip login page itself
        if (request.nextUrl.pathname === '/doctor/login') {
            return console.log("Skipping login page")
        }

        const session = await auth()
        if (!session) {
            const url = new URL("/doctor/login", request.url)
            return NextResponse.redirect(url)
        }

        // Strict Role Check
        // @ts-ignore
        if (session.user.role !== 'DOCTOR') {
            // If logged in but not a doctor (e.g. Patient), redirect to home or error
            return NextResponse.redirect(new URL("/", request.url))
        }

        // Force Password Change Check
        // @ts-ignore
        if (session.user.mustChangePassword && request.nextUrl.pathname !== '/doctor/change-password') {
            return NextResponse.redirect(new URL("/doctor/change-password", request.url))
        }
    }
})

export const config = {
    matcher: [
        // Skip Next.js internals and all static files, unless found in search params
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        // Always run for API routes
        '/(api|trpc)(.*)',
    ],
}
