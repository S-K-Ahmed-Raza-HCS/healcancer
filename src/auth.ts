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
                patientId: {},
                isDev: {}
            },
            authorize: async (credentials) => {
                const credentialsData = credentials as Record<string, string>;
                
                if (credentialsData.isDev === "true") {
                    return {
                        id: "dev-patient-123",
                        email: "dev@patient.com",
                        name: "Dev Patient",
                        role: "PATIENT",
                        patientId: "HCS-DEV-123",
                        image: null,
                    }
                }

                const loginId = credentialsData.patientId || credentialsData.email;
                const password = credentialsData.password;

                if (!loginId || !password) return null;

                // 1. Check Patient
                const patient = await (prisma.patient as any).findFirst({
                    where: loginId.includes('@')
                        ? { email: loginId }
                        : loginId.startsWith('HCS-')
                            ? { patientId: loginId }
                            : { phone: loginId },
                })

                if (patient) {
                    const isValidOtp =
                        patient.otpCode === password &&
                        patient.otpExpires &&
                        new Date() < new Date(patient.otpExpires);

                    const isValidPassword = patient.password
                        ? await bcrypt.compare(password, patient.password)
                        : false;

                    if (isValidOtp || isValidPassword) {
                        if (isValidOtp) {
                            // Clear OTP after successful use
                            await (prisma.patient as any).update({
                                where: { id: patient.id },
                                data: { otpCode: null, otpExpires: null }
                            });
                        }
                        return {
                            id: patient.id,
                            email: patient.email,
                            name: patient.name,
                            role: "PATIENT",
                            patientId: (patient as any).patientId,
                            image: (patient as any).profileImageUrl || null,
                        }
                    }
                }

                // 2. Check User Model (Staff/Admins) - Login only by Email
                if (loginId.includes('@')) {
                    const user = await prisma.user.findUnique({
                        where: { email: loginId },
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
                                    mustChangePassword: user.mustChangePassword,
                                    image: user.imageUrl || null,
                                }
                            }
                        } catch (e) {
                            console.error("Argon2 verify error:", e);
                        }
                    }
                }

                return null
            },
        }),
    ],
})
