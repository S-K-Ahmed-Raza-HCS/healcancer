"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useRiskStore } from "@/lib/store/useRiskStore";
import { 
  CheckCircle2, 
  AlertCircle, 
  Activity, 
  ArrowRight, 
  Download, 
  Calendar,
  RotateCcw,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import NavigationGuard from "@/components/guards/NavigationGuard";
import { mapAnswersToPoints } from "@/lib/risk/scoringMapper";
import { menQuestions } from "@/lib/risk/menQuestions";
import { womenQuestions } from "@/lib/risk/womenQuestions";
import { ConsultationBookingModal } from "@/components/regional/ConsultationBookingModal";

interface QuestionNode {
    id: string;
    text: string;
    options?: any[];
    subQuestions?: QuestionNode[];
    set?: string;
}

const flattenQuestions = (questions: QuestionNode[]) => {
    const questionMap = new Map<string, { text: string; options: Record<string, string> }>();
    const traverse = (items: QuestionNode[]) => {
        items.forEach((item) => {
            questionMap.set(item.id, {
                text: item.text,
                options: Object.fromEntries((item.options || []).map((opt) => [opt.value, opt.label]))
            });
            if (item.subQuestions?.length) {
                traverse(item.subQuestions);
            }
        });
    };
    traverse(questions);
    return questionMap;
};

const formatAnswerValue = (value: string | boolean | number | null | undefined, optionMap: Record<string, string>) => {
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (value !== null && value !== undefined) {
        const strValue = value.toString();
        return optionMap[strValue] ?? (typeof value === "string" ? strValue.replace(/_/g, " ") : strValue);
    }
    return "Not answered";
};

const menQuestionMap = flattenQuestions(menQuestions as QuestionNode[]);
const womenQuestionMap = flattenQuestions(womenQuestions as QuestionNode[]);

const normalizeBucket = (bucket: string) => (bucket === "URGENT" || bucket === "DANGEROUS" ? "HIGH" : bucket);

const bucketConfig = {
  LOW: {
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
    icon: <CheckCircle2 size={48} className="text-emerald-500" />,
    label: "Low Risk",
    description: "Likely no immediate cancer concern. Could be general health issue.",
  },
  MEDIUM: {
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-100",
    icon: <AlertCircle size={48} className="text-amber-500" />,
    label: "Medium Risk",
    description: "Some warning signs present. Needs basic diagnostic check.",
  },
  HIGH: {
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-100",
    icon: <Activity size={48} className="text-orange-500" />,
    label: "High Risk",
    description: "Strong suspicion or recurrence risk. Needs clinical evaluation soon.",
  },
};

export default function ResultPage() {
  const router = useRouter();
  const { profile, result, answers, gender, country, reset } = useRiskStore();
  const [mounted, setMounted] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!result) {
      router.push("/risk-check");
    }
  }, [result, router]);

  if (!mounted || !result) return null;

  const normalizedBucket = normalizeBucket(result.bucket);
  const config = bucketConfig[normalizedBucket as keyof typeof bucketConfig];

  const questionMap = gender === "MEN" ? menQuestionMap : womenQuestionMap;
  const points = mapAnswersToPoints(answers || {});
  
  const contributingQuestions = Object.entries(points)
      .filter(([id, score]) => score > 0 && questionMap.has(id))
      .map(([id, score]) => {
          const meta = questionMap.get(id);
          const answerVal = answers?.[id];
          const answerLabel = formatAnswerValue(answerVal, meta?.options || {});
          return `${meta?.text} — ${answerLabel} (+${score} points)`;
      });
      
  const allFindings = Array.from(new Set([...result.reasons, ...contributingQuestions]));

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 flex flex-col items-center">
      <NavigationGuard />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl w-full"
      >
        {/* Result Header */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-200 mb-8 overflow-hidden relative">
          <div className={`absolute top-0 left-0 w-full h-2 ${config.color.replace('text', 'bg')}`} />
          
          <div className="flex flex-col md:flex-row items-center gap-8 mb-8 text-center md:text-left">
            <div className={`p-6 ${config.bg} rounded-3xl border ${config.border}`}>
              {config.icon}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Assessment for {profile?.name}</p>
              <h1 className={`text-3xl md:text-4xl font-black ${config.color}`}>{config.label}</h1>
              {config.description && (
                <p className={`text-sm mt-2 font-medium ${config.color} opacity-80 leading-snug`}>{config.description}</p>
              )}
              {result.score !== null && (
                <p className="text-slate-500 mt-2 font-medium">
                  Risk Score: <span className="text-slate-900 font-bold">{result.score}/25</span>
                </p>
              )}
            </div>
          </div>

          {/* Reasons Section */}
          <div className="space-y-4 mb-10">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Info size={20} className="text-blue-500" />
              Key Findings
            </h3>
            <div className="grid gap-3">
              {allFindings.length === 0 ? (
                <div className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-100 font-medium">
                  No major risk factors triggered.
                </div>
              ) : (
                allFindings.map((reason, index) => (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    key={index}
                    className="flex items-start gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100"
                  >
                    <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">{reason}</p>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Recommended Action */}
          <div className={`${config.bg} border-2 ${config.border} rounded-2xl p-6`}>
            <h4 className={`text-sm font-black uppercase tracking-widest mb-2 ${config.color}`}>Recommended Action</h4>
            <p className="text-lg font-bold text-slate-900 leading-snug">{result.recommendedAction}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12 text-center">
            <Button
              className="h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-lg font-bold shadow-xl shadow-blue-200"
              onClick={() => {
                const level = normalizedBucket.toLowerCase();
                router.push(`/risk-check/disclaimer?riskLevel=${level}`);
              }}
            >
              <ArrowRight className="mr-2" size={20} />
              Continue to Guidance
            </Button>
            <Button
              variant="outline"
              className="h-14 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-lg font-bold shadow-sm"
              onClick={() => setBookingModalOpen(true)}
            >
              <Calendar className="mr-2" size={20} />
              Book Consultation
            </Button>
        </div>

        {/* Disclaimer & Reset */}
        <div className="text-center px-4">
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 mb-8">
            <div className="flex justify-center mb-3">
              <AlertCircle size={24} className="text-amber-500" />
            </div>
            <p className="text-sm text-amber-900 font-medium leading-relaxed max-w-lg mx-auto">
              Medical Disclaimer: This analysis is based on provided answers and is intended for screening purposes only. It does not constitute a medical diagnosis. Always seek the advice of your physician.
            </p>
          </div>

          <Button 
            variant="ghost" 
            className="text-slate-400 hover:text-slate-900 font-bold transition-colors"
            onClick={() => {
              reset();
              router.push("/risk-check");
            }}
          >
            <RotateCcw className="mr-2" size={18} />
            Start New Assessment
          </Button>
        </div>
      </motion.div>

      {/* Verified Oncology Consultation & Directory Modal */}
      <ConsultationBookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        defaultCountry={country || "Nigeria"}
        patientProfile={profile}
        riskBucket={result.bucket}
      />
    </div>
  );
}
