import * as z from "zod";

export const patientLoginSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required"),
  password: z.string().min(1, "Password is required"),
});

export const patientRegisterSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().min(10, "Valid phone number required").max(15, "Phone number is too long").optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(1, "Confirm password is required"),
})
.refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})
.refine((data) => {
  const hasEmail = data.email && data.email.trim() !== "";
  const hasPhone = data.phone && data.phone.trim() !== "";
  return hasEmail || hasPhone;
}, {
  message: "Either Email or Phone number must be provided",
  path: ["email"],
});

export const forgotPatientIdSchema = z.object({
  emailOrPhone: z.string().min(1, "Email or phone is required"),
});
