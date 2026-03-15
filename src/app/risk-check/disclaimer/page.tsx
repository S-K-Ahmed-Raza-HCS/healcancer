"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent,
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ShieldCheck, Shield, Home, Headphones } from "lucide-react";
import { cn } from "@/lib/utils";

type RiskLevel = "urgent" | "dangerous" | "medium" | "default";

function DisclaimerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const riskLevelRaw = searchParams.get("riskLevel");

  // Logic to determine risk bucket
  let riskLevel: RiskLevel = "default";
  if (riskLevelRaw === "urgent" || riskLevelRaw === "dangerous") {
    riskLevel = riskLevelRaw;
  } else if (riskLevelRaw === "medium") {
    riskLevel = "medium";
  }

  const config = {
    urgent: {
      title: "Our Medical Experts Will Contact You Soon",
      message: "Please do not panic. Based on your responses, our medical experts will review your case and contact you within the next 12 hours for further guidance.",
      style: "border-red-400 bg-red-50/50",
      icon: <ShieldAlert className="text-red-500 w-12 h-12" />
    },
    dangerous: {
      title: "Our Medical Experts Will Contact You Soon",
      message: "Please do not panic. Based on your responses, our medical experts will review your case and contact you within the next 12 hours for further guidance.",
      style: "border-red-400 bg-red-50/50",
      icon: <ShieldAlert className="text-red-500 w-12 h-12" />
    },
    medium: {
      title: "Thank You for Completing the Risk Check",
      message: "Our experts will review your assessment and contact you within 12 hours with guidance and next steps.",
      style: "border-yellow-400 bg-yellow-50/50",
      icon: <Shield className="text-yellow-500 w-12 h-12" />
    },
    default: {
      title: "Assessment Submitted",
      message: "Your assessment has been successfully submitted. Our team will review your information and reach out if necessary.",
      style: "border-green-400 bg-green-50/50",
      icon: <ShieldCheck className="text-green-500 w-12 h-12" />
    }
  };

  const currentConfig = config[riskLevel];

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
      <Card className={cn(
        "max-w-xl w-full shadow-2xl border-2 transition-all duration-500",
        currentConfig.style
      )}>
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center animate-pulse">
            {currentConfig.icon}
          </div>
          <CardTitle className="text-3xl font-bold text-slate-900 leading-tight">
            {currentConfig.title}
          </CardTitle>
          <CardDescription className="text-lg text-slate-600 font-medium">
            Please do not panic. This assessment is only an early screening tool and not a medical diagnosis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-inner">
            <p className="text-slate-700 leading-relaxed text-lg">
              {currentConfig.message}
            </p>
          </div>
          <p className="text-slate-500 text-sm">
            Our qualified medical experts will review your information and guide you with the next appropriate steps.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-4 pt-6">
          <Button 
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-lg hover:shadow-blue-200"
            onClick={() => router.push("/contact")}
          >
            <Headphones className="mr-2 w-5 h-5" />
            Contact Support
          </Button>
          <Button 
            variant="outline"
            className="w-full h-12 rounded-xl border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold transition-all"
            onClick={() => router.push("/")}
          >
            <Home className="mr-2 w-5 h-5" />
            Back to Home
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function DisclaimerPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    }>
      <DisclaimerContent />
    </Suspense>
  );
}
