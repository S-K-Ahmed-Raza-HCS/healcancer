"use server";

import prisma from "@/lib/prisma";

export async function submitContactForm(formData: {
  fullName: string;
  email: string;
  whoFor: string;
  message: string;
  phone?: string;
  agree: boolean;
}) {
  try {
    // @ts-ignore - Prisma types might not be updated due to generator failure
    const inquiry = await prisma.contactInquiry.create({
      data: {
        fullName: formData.fullName,
        email: formData.email,
        whoFor: formData.whoFor,
        message: formData.message,
        phone: formData.phone || null,
        agree: formData.agree,
      },
    });
    return { success: true, inquiry };
  } catch (error) {
    console.error("Error submitting contact form:", error);
    return { success: false, error: "Failed to submit form" };
  }
}
