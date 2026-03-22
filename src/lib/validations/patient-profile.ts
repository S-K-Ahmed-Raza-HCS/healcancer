import * as z from "zod";

export const patientProfileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits").max(15, "Phone number is too long").optional().or(z.literal("")),
  gender: z.enum(["male", "female", "other"]).optional().nullable(),
  dateOfBirth: z.string().optional().nullable(), // Store as ISO string from form
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).optional().nullable(),
  address: z.object({
    addressLine1: z.string().optional(),
    addressLine2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pincode: z.string().length(6, "Pincode must be 6 digits").optional().or(z.literal("")),
    country: z.string().optional(),
  }).optional(),
  medical: z.object({
    existingConditions: z.array(z.string()).optional(),
    allergies: z.array(z.string()).optional(),
    familyHistory: z.string().optional(),
    currentMedications: z.array(z.string()).optional(),
    pastSurgeries: z.array(z.string()).optional(),
  }).optional(),
  lifestyle: z.object({
    smokingStatus: z.string().optional(),
    alcoholConsumption: z.string().optional(),
    dietType: z.string().optional(),
    physicalActivityLevel: z.string().optional(),
  }).optional(),
  emergencyContact: z.object({
    contactName: z.string().optional(),
    relationship: z.string().optional(),
    contactPhone: z.string().optional(),
  }).optional(),
  profileImageUrl: z.string().url().optional().or(z.literal("")),
});

export type PatientProfileValues = z.infer<typeof patientProfileSchema>;
