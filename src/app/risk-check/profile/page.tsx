"use client";

import { useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useRiskStore } from "@/lib/store/useRiskStore";
import { User, Calendar, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IndiaFlag, NigeriaFlag } from "@/components/ui/CountryFlags";

function formatPhoneNumber(val: string, country: string | null): string {
  const digitsOnly = val.replace(/[^\d+]/g, "");
  
  if (country === "Nigeria") {
    // If user explicitly types +234
    if (digitsOnly.startsWith("+234")) {
      const rest = digitsOnly.slice(4);
      if (rest.length <= 3) return `+234 ${rest}`;
      if (rest.length <= 6) return `+234 ${rest.slice(0, 3)} ${rest.slice(3)}`;
      return `+234 ${rest.slice(0, 3)} ${rest.slice(3, 6)} ${rest.slice(6, 10)}`;
    }
    // Local Nigerian format: 080X XXX XXXX (11 digits)
    if (digitsOnly.startsWith("0")) {
      if (digitsOnly.length <= 4) return digitsOnly;
      if (digitsOnly.length <= 7) return `${digitsOnly.slice(0, 4)} ${digitsOnly.slice(4)}`;
      return `${digitsOnly.slice(0, 4)} ${digitsOnly.slice(4, 7)} ${digitsOnly.slice(7, 11)}`;
    }
    // Without leading 0: 80X XXX XXXX (10 digits)
    if (digitsOnly.length <= 3) return digitsOnly;
    if (digitsOnly.length <= 6) return `${digitsOnly.slice(0, 3)} ${digitsOnly.slice(3)}`;
    return `${digitsOnly.slice(0, 3)} ${digitsOnly.slice(3, 6)} ${digitsOnly.slice(6, 10)}`;
  } else {
    // India format: 98765 43210 (5-5 grouping)
    if (digitsOnly.startsWith("+91")) {
      const rest = digitsOnly.slice(3);
      if (rest.length <= 5) return `+91 ${rest}`;
      return `+91 ${rest.slice(0, 5)} ${rest.slice(5, 10)}`;
    }
    if (digitsOnly.length <= 5) return digitsOnly;
    return `${digitsOnly.slice(0, 5)} ${digitsOnly.slice(5, 10)}`;
  }
}

export default function ProfilePage() {
  const router = useRouter();
  const { setProfile, country, gender } = useRiskStore();
  const isNigeria = country === "Nigeria";

  // Redirect if gender/country not selected
  useEffect(() => {
    if (!gender) {
      router.push("/risk-check");
    }
  }, [gender, router]);

  const profileSchema = useMemo(() => {
    return z.object({
      name: z.string().trim().min(2, "Name must be at least 2 characters"),
      age: z.coerce.number().min(18, "Age must be at least 18").max(100, "Age must be under 100"),
      phone: z.string().superRefine((val, ctx) => {
        const cleaned = val.replace(/[\s\-\(\)]/g, "");
        if (isNigeria) {
          // Nigerian phone format:
          // Local: 070X, 080X, 081X, 090X, 091X (11 digits)
          // or 10 digits without leading 0
          // or international +234 followed by 10 digits
          const isNigerian = /^(\+?234|0)?[789]\d{9}$/.test(cleaned);
          if (!isNigerian) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Please enter a valid Nigerian phone number (e.g. 0801 234 5678 or +234 801 234 5678)",
            });
          }
        } else {
          // Indian phone format: 10 digits starting with 6-9, optional +91
          const isIndian = /^(?:\+91|91)?[6789]\d{9}$/.test(cleaned);
          if (!isIndian) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Please enter a valid 10-digit Indian phone number (e.g. 98765 43210)",
            });
          }
        }
      }),
    });
  }, [isNigeria]);

  type ProfileFormData = z.infer<typeof profileSchema>;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema) as any,
    mode: "onChange",
    defaultValues: {
      name: "",
      age: undefined as any,
      phone: "",
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    let normalizedPhone = data.phone.replace(/[\s\-]/g, "");
    if (isNigeria) {
      if (normalizedPhone.startsWith("0")) {
        normalizedPhone = "+234" + normalizedPhone.slice(1);
      } else if (!normalizedPhone.startsWith("+234")) {
        normalizedPhone = "+234" + normalizedPhone;
      }
    } else {
      if (!normalizedPhone.startsWith("+91") && normalizedPhone.length === 10) {
        normalizedPhone = "+91" + normalizedPhone;
      }
    }

    setProfile({
      name: data.name.trim(),
      age: data.age,
      phone: normalizedPhone,
    });
    router.push("/risk-check/questions");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="max-w-md w-full bg-white/80 backdrop-blur-xl border border-white/40 rounded-3xl p-8 shadow-2xl"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Tell us about yourself</h2>
          <p className="text-gray-500 mt-1">This helps us personalize your risk report.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-semibold text-gray-700">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                id="name"
                placeholder="John Doe"
                className={`pl-10 h-12 bg-white/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 ${errors.name ? 'border-red-500' : ''}`}
                {...register("name")}
              />
            </div>
            {errors.name && <p className="text-xs text-red-500 mt-1 ml-1">{errors.name.message}</p>}
          </div>

          {/* Age */}
          <div className="space-y-2">
            <Label htmlFor="age" className="text-sm font-semibold text-gray-700">Age</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                id="age"
                type="number"
                placeholder="45"
                className={`pl-10 h-12 bg-white/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 ${errors.age ? 'border-red-500' : ''}`}
                {...register("age")}
              />
            </div>
            {errors.age && <p className="text-xs text-red-500 mt-1 ml-1">{errors.age.message}</p>}
          </div>

          {/* Phone Number formatted according to country */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="phone" className="text-sm font-semibold text-gray-700">
                Phone Number
              </Label>
              <span className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                {isNigeria ? (
                  <>
                    <NigeriaFlag className="w-4 h-3" />
                    <span>Nigeria (+234)</span>
                  </>
                ) : (
                  <>
                    <IndiaFlag className="w-4 h-3" />
                    <span>India (+91)</span>
                  </>
                )}
              </span>
            </div>

            <div className="relative flex items-center">
              {/* Dial code badge inside input */}
              <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pr-2.5 border-r border-gray-200 text-gray-700 select-none z-10">
                {isNigeria ? (
                  <>
                    <NigeriaFlag className="w-5 h-3.5" />
                    <span className="text-xs font-bold text-gray-800">+234</span>
                  </>
                ) : (
                  <>
                    <IndiaFlag className="w-5 h-3.5" />
                    <span className="text-xs font-bold text-gray-800">+91</span>
                  </>
                )}
              </div>

              <Input
                id="phone"
                type="tel"
                placeholder={isNigeria ? "0801 234 5678" : "98765 43210"}
                className={`pl-24 h-12 bg-white/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 font-medium tracking-wide ${
                  errors.phone ? 'border-red-500' : ''
                }`}
                {...register("phone", {
                  onChange: (e) => {
                    const formatted = formatPhoneNumber(e.target.value, isNigeria ? "Nigeria" : "India");
                    setValue("phone", formatted, { shouldValidate: true });
                  },
                })}
              />
            </div>
            {errors.phone ? (
              <p className="text-xs text-red-500 mt-1 ml-1">{errors.phone.message}</p>
            ) : (
              <p className="text-[11px] text-gray-500 ml-1">
                {isNigeria
                  ? "Format: 11-digit local (e.g. 0801 234 5678) or 10-digit mobile number"
                  : "Format: 10-digit mobile number (e.g. 98765 43210)"}
              </p>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1 rounded-xl h-12"
              onClick={() => router.back()}
            >
              <ArrowLeft size={18} className="mr-2" />
              Back
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl h-12"
              disabled={!isValid}
            >
              Next Step
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
