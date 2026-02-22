"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useRiskStore } from "@/lib/store/useRiskStore";
import { User, Phone, Calendar, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.coerce.number().min(18, "Age must be at least 18").max(100, "Age must be under 100"),
  phone: z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { setProfile } = useRiskStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema) as any,
    mode: "onChange",
    defaultValues: {
      name: "",
      age: undefined as any,
      phone: "",
    }
  });

  const onSubmit = (data: ProfileFormData) => {
    setProfile(data);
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

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-semibold text-gray-700">Phone Number</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                id="phone"
                placeholder="10 digit mobile number"
                className={`pl-10 h-12 bg-white/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 ${errors.phone ? 'border-red-500' : ''}`}
                {...register("phone")}
              />
            </div>
            {errors.phone && <p className="text-xs text-red-500 mt-1 ml-1">{errors.phone.message}</p>}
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
