"use client";

import { useMemo, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useRiskStore } from "@/lib/store/useRiskStore";
import { User, Calendar, ArrowRight, ArrowLeft, MapPin, Tag, Pencil, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IndiaFlag, NigeriaFlag } from "@/components/ui/CountryFlags";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import {
  NIGERIA_STATES,
  getNigeriaLgasForState,
  normalizeNigeriaState,
  normalizeNigeriaLga,
} from "@/lib/locations/nigeria";
import { INDIA_STATES_AND_UTS } from "@/lib/locations/india";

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
  const {
    setProfile,
    setCampLocation,
    setProgram,
    country,
    gender,
    campLocation,
    program: storeProgram,
  } = useRiskStore();
  const isNigeria = country === "Nigeria";
  const resolvedCountry: "Nigeria" | "India" = isNigeria ? "Nigeria" : "India";

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const hasSavedCampForCountry = Boolean(
    mounted &&
      campLocation &&
      campLocation.country === resolvedCountry &&
      campLocation.state &&
      (!isNigeria || campLocation.lga)
  );

  // If volunteer already has a sticky camp location for this country, collapse dropdowns into a compact banner by default
  const [editingLocation, setEditingLocation] = useState<boolean>(false);
  const [showProgramField, setShowProgramField] = useState<boolean>(false);

  // Redirect if gender/country not selected
  useEffect(() => {
    if (!gender) {
      router.push("/risk-check");
    }
  }, [gender, router]);

  const profileSchema = useMemo(() => {
    return z
      .object({
        name: z.string().trim().min(2, "Name must be at least 2 characters"),
        age: z.coerce.number().min(18, "Age must be at least 18").max(100, "Age must be under 100"),
        phone: z.string().superRefine((val, ctx) => {
          const cleaned = val.replace(/[\s\-\(\)]/g, "");
          if (isNigeria) {
            const isNigerian = /^(\+?234|0)?[789]\d{9}$/.test(cleaned);
            if (!isNigerian) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Please enter a valid Nigerian phone number (e.g. 0801 234 5678 or +234 801 234 5678)",
              });
            }
          } else {
            const isIndian = /^(?:\+91|91)?[6789]\d{9}$/.test(cleaned);
            if (!isIndian) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Please enter a valid 10-digit Indian phone number (e.g. 98765 43210)",
              });
            }
          }
        }),
        state: z.string().trim().optional(),
        lga: z.string().trim().optional(),
        program: z.string().trim().max(120, "Program name too long").optional(),
      })
      .superRefine((val, ctx) => {
        if (isNigeria) {
          const validState = normalizeNigeriaState(val.state);
          if (!validState) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["state"],
              message: "Please select a Nigerian State (36 states or FCT)",
            });
            return;
          }
          const validLga = normalizeNigeriaLga(validState, val.lga);
          if (!validLga) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["lga"],
              message: `Please select a Local Government Area (LGA) in ${validState}`,
            });
          }
        }
      });
  }, [isNigeria]);

  type ProfileFormData = z.infer<typeof profileSchema>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid, touchedFields, dirtyFields, isSubmitted },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema) as any,
    mode: "onChange",
    defaultValues: {
      name: "",
      age: undefined as any,
      phone: "",
      state: "",
      lga: "",
      program: "",
    },
  });

  const showFieldError = (field: keyof ProfileFormData) =>
    Boolean(errors[field] && (touchedFields[field] || dirtyFields[field] || isSubmitted));

  const selectedState = watch("state") || "";
  const selectedLga = watch("lga") || "";
  const selectedProgram = watch("program") || "";

  // Hydrate sticky camp location & URL program after mount (Zustand persist)
  useEffect(() => {
    const matchingCamp = campLocation && campLocation.country === resolvedCountry ? campLocation : null;
    if (matchingCamp) {
      if (matchingCamp.state && !selectedState) {
        setValue("state", matchingCamp.state, { shouldValidate: true });
      }
      if (matchingCamp.lga && !selectedLga) {
        setValue("lga", matchingCamp.lga, { shouldValidate: true });
      }
      if (matchingCamp.program && !selectedProgram) {
        setValue("program", matchingCamp.program, { shouldValidate: true });
        setShowProgramField(true);
      }
    } else if (storeProgram && !selectedProgram) {
      setValue("program", storeProgram, { shouldValidate: true });
      setShowProgramField(true);
    }
  }, [campLocation, storeProgram, resolvedCountry, setValue]);

  const lgaOptions = useMemo(() => {
    if (!isNigeria || !selectedState) return [];
    return getNigeriaLgasForState(selectedState);
  }, [isNigeria, selectedState]);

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

    const cleanState = isNigeria
      ? normalizeNigeriaState(data.state) || data.state?.trim() || ""
      : data.state?.trim() || "";
    const cleanLga = isNigeria
      ? normalizeNigeriaLga(cleanState, data.lga) || data.lga?.trim() || ""
      : data.lga?.trim() || "";
    const cleanProgram = data.program?.trim() || undefined;

    if (cleanState) {
      setCampLocation({
        country: resolvedCountry,
        state: cleanState,
        lga: cleanLga || undefined,
        program: cleanProgram,
      });
    }
    setProgram(cleanProgram || null);

    setProfile({
      name: data.name.trim(),
      age: data.age,
      phone: normalizedPhone,
      state: cleanState || undefined,
      lga: cleanLga || undefined,
      program: cleanProgram,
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
                className={`pl-10 h-12 bg-white/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 ${showFieldError("name") ? 'border-red-500' : ''}`}
                {...register("name")}
              />
            </div>
            {showFieldError("name") && <p className="text-xs text-red-500 mt-1 ml-1">{errors.name?.message}</p>}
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
                className={`pl-10 h-12 bg-white/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 ${showFieldError("age") ? 'border-red-500' : ''}`}
                {...register("age")}
              />
            </div>
            {showFieldError("age") && <p className="text-xs text-red-500 mt-1 ml-1">{errors.age?.message}</p>}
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
                  showFieldError("phone") ? 'border-red-500' : ''
                }`}
                {...register("phone", {
                  onChange: (e) => {
                    const formatted = formatPhoneNumber(e.target.value, isNigeria ? "Nigeria" : "India");
                    setValue("phone", formatted, { shouldValidate: true, shouldDirty: true, shouldTouch: true });
                  },
                })}
              />
            </div>
            {showFieldError("phone") ? (
              <p className="text-xs text-red-500 mt-1 ml-1">{errors.phone?.message}</p>
            ) : (
              <p className="text-[11px] text-gray-500 ml-1">
                {isNigeria
                  ? "Format: 11-digit local (e.g. 0801 234 5678) or 10-digit mobile number"
                  : "Format: 10-digit mobile number (e.g. 98765 43210)"}
              </p>
            )}
          </div>

          {/* Location: Cascading State & LGA (Required for Nigeria; Optional State/District for India) */}
          <div className="space-y-3 pt-1">
            {hasSavedCampForCountry && !editingLocation && selectedState ? (
              <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    <CheckCircle2 size={13} className="shrink-0" />
                    <span>Sticky Camp Location</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate">
                    {selectedState}
                    {selectedLga ? ` • ${selectedLga}` : ""}
                  </p>
                  {selectedProgram && (
                    <p className="text-xs text-emerald-700 font-medium mt-0.5 truncate flex items-center gap-1">
                      <Tag size={11} className="shrink-0" />
                      <span>Program: {selectedProgram}</span>
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingLocation(true)}
                  className="shrink-0 h-8 px-2.5 rounded-lg bg-white border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold"
                >
                  <Pencil size={12} className="mr-1" />
                  Change
                </Button>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="state-select" className="text-sm font-semibold text-gray-700">
                      {isNigeria ? (
                        <>
                          State (Nigeria) <span className="text-red-500">*</span>
                        </>
                      ) : (
                        "State / Union Territory (Optional)"
                      )}
                    </Label>
                    {hasSavedCampForCountry && editingLocation && (
                      <button
                        type="button"
                        onClick={() => setEditingLocation(false)}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Done
                      </button>
                    )}
                  </div>
                  <SearchableSelect
                    id="state-select"
                    options={isNigeria ? NIGERIA_STATES : INDIA_STATES_AND_UTS}
                    value={selectedState}
                    onChange={(newState) => {
                      setValue("state", newState, { shouldValidate: true, shouldTouch: true, shouldDirty: true });
                      if (isNigeria) {
                        setValue("lga", "", { shouldValidate: true, shouldTouch: false, shouldDirty: false });
                      }
                    }}
                    placeholder={isNigeria ? "Select Nigerian State (36 States + FCT)" : "Select State or UT"}
                    searchPlaceholder="Type state name..."
                    hasError={showFieldError("state")}
                    icon={<MapPin size={16} />}
                  />
                  {showFieldError("state") && (
                    <p className="text-xs text-red-500 mt-1 ml-1">{errors.state?.message}</p>
                  )}
                </div>

                {isNigeria ? (
                  <div className="space-y-2">
                    <Label htmlFor="lga-select" className="text-sm font-semibold text-gray-700">
                      Local Government Area (LGA) <span className="text-red-500">*</span>
                    </Label>
                    <SearchableSelect
                      id="lga-select"
                      options={lgaOptions}
                      value={selectedLga}
                      onChange={(newLga) => {
                        setValue("lga", newLga, { shouldValidate: true, shouldTouch: true, shouldDirty: true });
                      }}
                      disabled={!selectedState || lgaOptions.length === 0}
                      placeholder={
                        selectedState
                          ? `Select LGA in ${selectedState} (${lgaOptions.length} LGAs)`
                          : "Select State first..."
                      }
                      searchPlaceholder="Search LGA name..."
                      hasError={showFieldError("lga")}
                      icon={<MapPin size={16} />}
                    />
                    {showFieldError("lga") && (
                      <p className="text-xs text-red-500 mt-1 ml-1">{errors.lga?.message}</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="city-district" className="text-sm font-semibold text-gray-700">
                      City / District (Optional)
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <Input
                        id="city-district"
                        placeholder="e.g. Mumbai, Bhubaneswar, Bengaluru"
                        className="pl-10 h-12 bg-white/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600"
                        {...register("lga")}
                      />
                    </div>
                  </div>
                )}

                {/* Outreach Program / Campaign Tag */}
                {!showProgramField ? (
                  <button
                    type="button"
                    onClick={() => setShowProgramField(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 ml-0.5"
                  >
                    <Tag size={12} />
                    <span>+ Tag outreach program / camp (for health workers)</span>
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <Label htmlFor="program" className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                      <Tag size={13} className="text-gray-400" />
                      <span>Outreach Program / Camp (Optional)</span>
                    </Label>
                    <Input
                      id="program"
                      placeholder="e.g. Lagos-Pink-Outreach-Nov"
                      className="h-11 bg-white/50 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 text-sm"
                      {...register("program")}
                    />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex gap-4 pt-2">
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
