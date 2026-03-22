"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, User, MapPin, Activity, Heart, ShieldAlert, Phone } from "lucide-react";
import { useSession } from "next-auth/react";
import { patientProfileSchema, PatientProfileValues } from "@/lib/validations/patient-profile";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AvatarUpload } from "./AvatarUpload";
import { useRouter } from "next/navigation";

interface ProfileFormProps {
  initialData: any;
}

export function ProfileForm({ initialData }: ProfileFormProps) {
  const router = useRouter();
  const { update } = useSession();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const form = useForm<PatientProfileValues>({
    resolver: zodResolver(patientProfileSchema),
    defaultValues: {
      fullName: initialData.name || "",
      phoneNumber: initialData.phoneNumber || "",
      gender: initialData.gender || "other",
      dateOfBirth: initialData.dateOfBirth ? new Date(initialData.dateOfBirth).toISOString().split('T')[0] : "",
      bloodGroup: initialData.bloodGroup || null,
      address: {
        addressLine1: initialData.address?.addressLine1 || "",
        addressLine2: initialData.address?.addressLine2 || "",
        city: initialData.address?.city || "",
        state: initialData.address?.state || "",
        pincode: initialData.address?.pincode || "",
        country: initialData.address?.country || "",
      },
      medical: {
        existingConditions: initialData.existingConditions || [],
        allergies: initialData.allergies || [],
        familyHistory: initialData.familyHistory || "",
        currentMedications: initialData.currentMedications || [],
        pastSurgeries: initialData.pastSurgeries || [],
      },
      lifestyle: {
        smokingStatus: initialData.lifestyle?.smokingStatus || "never",
        alcoholConsumption: initialData.lifestyle?.alcoholConsumption || "never",
        dietType: initialData.lifestyle?.dietType || "balanced",
        physicalActivityLevel: initialData.lifestyle?.physicalActivityLevel || "moderate",
      },
      emergencyContact: {
        contactName: initialData.emergencyContact?.contactName || "",
        relationship: initialData.emergencyContact?.relationship || "",
        contactPhone: initialData.emergencyContact?.contactPhone || "",
      },
      profileImageUrl: initialData.profileImageUrl || "",
    },
  });

  const onSubmit = useCallback(async (data: PatientProfileValues) => {
    setIsSaving(true);
    setError("");
    setSuccess("");
    
    try {
      const response = await fetch("/api/patient/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Failed to update profile");

      // Update session to reflect new image in Topbar
      await update({
        user: {
          image: data.profileImageUrl
        }
      });

      setSuccess("Profile updated successfully!");
      router.refresh();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsSaving(false);
    }
  }, [router, update]);

  const watchedValues = form.watch();

  const calculateCompletion = useCallback(() => {
    const fields = [
      watchedValues.fullName,
      watchedValues.phoneNumber,
      watchedValues.gender,
      watchedValues.dateOfBirth,
      watchedValues.bloodGroup,
      watchedValues.address?.addressLine1,
      watchedValues.address?.city,
      watchedValues.address?.state,
      watchedValues.address?.pincode,
      watchedValues.address?.country,
      (watchedValues.medical?.existingConditions?.length ?? 0) > 0,
      (watchedValues.medical?.allergies?.length ?? 0) > 0,
      watchedValues.medical?.familyHistory,
      (watchedValues.medical?.currentMedications?.length ?? 0) > 0,
      watchedValues.lifestyle?.smokingStatus,
      watchedValues.lifestyle?.alcoholConsumption,
      watchedValues.lifestyle?.dietType,
      watchedValues.lifestyle?.physicalActivityLevel,
      watchedValues.emergencyContact?.contactName,
      watchedValues.emergencyContact?.relationship,
      watchedValues.emergencyContact?.contactPhone,
      watchedValues.profileImageUrl
    ];

    const filledFields = fields.filter(value => {
      if (typeof value === 'boolean') return value;
      if (Array.isArray(value)) return value.length > 0;
      return !!value;
    }).length;

    return Math.round((filledFields / fields.length) * 100);
  }, [watchedValues]);

  const completionPercent = calculateCompletion();

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm sticky top-24 z-40 backdrop-blur-md bg-white/90">
        <div className="flex items-center gap-4">
          <div className="h-2.5 w-48 bg-gray-100 rounded-full overflow-hidden">
             <div 
               className="h-full bg-teal-500 transition-all duration-500" 
               style={{ width: `${completionPercent}%` }}
             ></div>
          </div>
          <span className="text-xs font-medium text-gray-500">{completionPercent}% Complete</span>
        </div>
        <Button disabled={isSaving} type="submit" className="bg-teal-600 hover:bg-teal-700">
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">{error}</div>}
      {success && <div className="p-3 bg-green-50 text-green-600 rounded-lg text-sm border border-green-100">{success}</div>}

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="w-full grid grid-cols-6 bg-white border border-gray-100 p-1 h-auto rounded-xl">
          <TabsTrigger value="basic" className="py-2.5 rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-700 transition-all">
            <User className="h-4 w-4 mr-2" /> Basic
          </TabsTrigger>
          <TabsTrigger value="image" className="py-2.5 rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-700 transition-all">
            <Activity className="h-4 w-4 mr-2" /> Image
          </TabsTrigger>
          <TabsTrigger value="address" className="py-2.5 rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-700 transition-all">
            <MapPin className="h-4 w-4 mr-2" /> Address
          </TabsTrigger>
          <TabsTrigger value="medical" className="py-2.5 rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-700 transition-all">
            <Heart className="h-4 w-4 mr-2" /> Medical
          </TabsTrigger>
          <TabsTrigger value="lifestyle" className="py-2.5 rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-700 transition-all">
            <Activity className="h-4 w-4 mr-2" /> Lifestyle
          </TabsTrigger>
          <TabsTrigger value="emergency" className="py-2.5 rounded-lg data-[state=active]:bg-teal-50 data-[state=active]:text-teal-700 transition-all">
            <ShieldAlert className="h-4 w-4 mr-2" /> Emergency
          </TabsTrigger>
        </TabsList>

        <div className="mt-8">
          <TabsContent value="basic">
            <Card className="border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-xl font-bold text-gray-900">Basic Information</CardTitle>
                <CardDescription>Update your personal details and contact information.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input {...form.register("fullName")} placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label>Email (Readonly)</Label>
                  <Input value={initialData.email} disabled className="bg-gray-50 bg-gray-50" />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input {...form.register("phoneNumber")} placeholder="+91 9876543210" />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input type="date" {...form.register("dateOfBirth")} />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <select 
                    {...form.register("gender")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Blood Group</Label>
                  <select 
                    {...form.register("bloodGroup")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="image">
            <Card className="border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-xl font-bold text-gray-900">Profile Image</CardTitle>
                <CardDescription>Upload a custom photo or choose from our gallery.</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <AvatarUpload 
                  value={form.watch("profileImageUrl") || ""} 
                  onChange={(url: string) => form.setValue("profileImageUrl", url, { shouldDirty: true })} 
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="address">
            <Card className="border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-xl font-bold text-gray-900">Address Details</CardTitle>
                <CardDescription>Enter your residential address for location-based health services.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label>Address Line 1</Label>
                  <Input {...form.register("address.addressLine1")} placeholder="Street, Building, Apartment" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Address Line 2</Label>
                  <Input {...form.register("address.addressLine2")} placeholder="Landmark, Area" />
                </div>
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input {...form.register("address.city")} placeholder="New York" />
                </div>
                <div className="space-y-2">
                  <Label>State / Province</Label>
                  <Input {...form.register("address.state")} placeholder="NY" />
                </div>
                <div className="space-y-2">
                  <Label>Pincode / ZIP</Label>
                  <Input {...form.register("address.pincode")} placeholder="100001" maxLength={6} />
                </div>
                <div className="space-y-2">
                  <Label>Country</Label>
                  <Input {...form.register("address.country")} placeholder="United States" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="medical">
            <Card className="border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-xl font-bold text-gray-900">Medical History</CardTitle>
                <CardDescription>Provide details about your medical background for better care coordination.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label>Existing Conditions (Comma separated)</Label>
                  <Input 
                    placeholder="Diabetes, Hypertension..." 
                    defaultValue={form.getValues("medical.existingConditions")?.join(", ")}
                    onChange={(e) => form.setValue("medical.existingConditions", e.target.value.split(",").map(s => s.trim()), { shouldDirty: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Allergies (Comma separated)</Label>
                  <Input 
                    placeholder="Penicillin, Peanuts..." 
                    defaultValue={form.getValues("medical.allergies")?.join(", ")}
                    onChange={(e) => form.setValue("medical.allergies", e.target.value.split(",").map(s => s.trim()), { shouldDirty: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Family History</Label>
                  <Textarea {...form.register("medical.familyHistory")} placeholder="Specify any hereditary conditions..." />
                </div>
                <div className="space-y-2">
                   <Label>Current Medications (Comma separated)</Label>
                   <Input 
                     placeholder="Aspirin, Metformin..." 
                     defaultValue={form.getValues("medical.currentMedications")?.join(", ")}
                     onChange={(e) => form.setValue("medical.currentMedications", e.target.value.split(",").map(s => s.trim()), { shouldDirty: true })}
                   />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lifestyle">
            <Card className="border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-xl font-bold text-gray-900">Lifestyle Data</CardTitle>
                <CardDescription>Information about your daily habits and environment.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Smoking Status</Label>
                  <select {...form.register("lifestyle.smokingStatus")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="never">Never</option>
                    <option value="former">Former</option>
                    <option value="occasional">Occasional</option>
                    <option value="regular">Regular</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Alcohol Consumption</Label>
                  <select {...form.register("lifestyle.alcoholConsumption")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="never">Never</option>
                    <option value="occasional">Occasional</option>
                    <option value="regular">Regular</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Diet Type</Label>
                  <select {...form.register("lifestyle.dietType")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="balanced">Balanced</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="keto">Keto</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Physical Activity Level</Label>
                  <select {...form.register("lifestyle.physicalActivityLevel")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="sedentary">Sedentary</option>
                    <option value="light">Light</option>
                    <option value="moderate">Moderate</option>
                    <option value="active">Active</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="emergency">
            <Card className="border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-4">
                <CardTitle className="text-xl font-bold text-gray-900">Emergency Contact</CardTitle>
                <CardDescription>Who should we contact in case of an emergency?</CardDescription>
              </CardHeader>
              <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Contact Name</Label>
                  <Input {...form.register("emergencyContact.contactName")} placeholder="Jane Doe" />
                </div>
                <div className="space-y-2">
                  <Label>Relationship</Label>
                  <Input {...form.register("emergencyContact.relationship")} placeholder="Spouse, Sibling, etc." />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone</Label>
                  <Input {...form.register("emergencyContact.contactPhone")} placeholder="+91 9876543210" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
      
      <div className="flex justify-end pt-6">
        <Button disabled={isSaving} type="submit" className="px-8 bg-teal-600 hover:bg-teal-700 h-12 text-lg">
          {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />}
          Update All Information
        </Button>
      </div>
    </form>
  );
}
