import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { authConfig } from "./auth.config"

export const { handlers, signIn, signOut, auth } = NextAuth({
    ...authConfig,
    // adapter: PrismaAdapter(prisma), // Not needed for Credentials/JWT with custom model
    providers: [
        Credentials({
            credentials: {
                email: {},
                password: {},
            },
            authorize: async (credentials) => {
                if (!credentials?.email || !credentials?.password) {
                    return null
                }

                const email = credentials.email as string
                const password = credentials.password as string

                // 1. Check Patient (Separate model for now as per specific earlier flow)
                const patient = await prisma.patient.findUnique({
                    where: { email },
                })

                if (patient && patient.password) {
                    const isValid = await bcrypt.compare(password, patient.password)
                    if (isValid) {
                        return {
                            id: patient.id,
                            email: patient.email,
                            name: patient.name,
                            role: "PATIENT",
                            patientId: patient.patientId,
                        }
                    }
                }

                // 2. Check User Model (Unified Role-based Medical Staff & Admins)
                const user = await prisma.user.findUnique({
                    where: { email },
                })

                if (user && user.password) {
                    const argon2 = await import("argon2");
                    try {
                        const isValid = await argon2.verify(user.password, password);
                        if (isValid) {
                            return {
                                id: user.id,
                                email: user.email,
                                name: `${user.firstName} ${user.lastName}`,
                                role: user.role,
                                mustChangePassword: user.mustChangePassword
                            }
                        }
                    } catch (e) {
                        console.error("Argon2 verify error:", e);
                    }
                }

                return null

                return null
            },
        }),
    ],
})
