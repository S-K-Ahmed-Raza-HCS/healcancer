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

                // 1. Check Patient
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
                            role: "PATIENT", // explicit role
                        }
                    }
                }

                // 2. Check Doctor
                const doctor = await prisma.doctor.findUnique({
                    where: { email },
                })

                if (doctor && doctor.password) {
                    // verify with argon2
                    const argon2 = await import("argon2");
                    try {
                        const isValid = await argon2.verify(doctor.password, password);
                        if (isValid) {
                            return {
                                id: doctor.id,
                                email: doctor.email,
                                name: doctor.name,
                                role: doctor.role, // "DOCTOR"
                                mustChangePassword: doctor.mustChangePassword
                            }
                        }
                    } catch (e) {
                        console.error("Argon2 verify error:", e);
                    }
                }

                return null
            },
        }),
    ],
})
