"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useRiskStore } from "@/lib/store/useRiskStore";
import { menQuestions } from "@/lib/risk/menQuestions";
import { womenQuestions } from "@/lib/risk/womenQuestions";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, Check, X, Loader2 } from "lucide-react";
import NavigationGuard from "@/components/guards/NavigationGuard";

export default function QuestionsPage() {
  const router = useRouter();
  const { gender, country, program, profile, answers, setAnswer, setResult, currentStep, setCurrentStep } = useRiskStore();
  const [loading, setLoading] = useState(false);
  const [currentSubStep, setCurrentSubStep] = useState<number>(-1);

  // Redirect if profile is missing
  useEffect(() => {
    if (!profile) {
      router.push("/risk-check/profile");
    }
  }, [profile, router]);

  const questions = gender === "MEN" ? menQuestions : womenQuestions;
  const apiRoute = gender === "MEN" ? "/api/risk-men" : "/api/risk-women";

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentStep];
  const questionToShow = (currentSubStep !== -1 && currentQuestion?.subQuestions) 
    ? currentQuestion.subQuestions[currentSubStep] 
    : currentQuestion;

  const progress = ((currentStep + (currentSubStep !== -1 ? (currentSubStep + 1) / (currentQuestion.subQuestions?.length || 1) * 0.5 : 0)) / totalQuestions) * 100;

  const handleAnswer = async (answer: any) => {
    if (!currentQuestion || !questionToShow) return;
    
    // Save the answer
    setAnswer(questionToShow.id, answer);

    if (currentSubStep === -1 && currentQuestion.subQuestions && answer === true) {
      // Start sub-question flow
      setCurrentSubStep(0);
    } else if (currentSubStep !== -1 && currentQuestion.subQuestions && currentSubStep < currentQuestion.subQuestions.length - 1) {
      // Advance to next sub-question
      setCurrentSubStep(currentSubStep + 1);
    } else {
      // Finish current question flow and move to next main question
      if (currentStep < totalQuestions - 1) {
        setCurrentSubStep(-1);
        setCurrentStep(currentStep + 1);
      } else {
        // Final question answered, calculate results
        const finalAnswers = { ...answers, [questionToShow.id]: answer };
        calculateResults(finalAnswers);
      }
    }
  };

  const calculateResults = async (finalAnswers: Record<string, any>) => {
    setLoading(true);
    try {
      const response = await fetch(apiRoute, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          country: country || undefined,
          state: profile?.state || undefined,
          lga: profile?.lga || undefined,
          program: profile?.program || program || undefined,
          answers: finalAnswers,
        }),
      });

      if (!response.ok) throw new Error("Failed to calculate risk");

      const resultData = await response.json();
      setResult(resultData);
      router.push("/risk-check/result");
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4">
      <NavigationGuard />
      <div className="max-w-2xl w-full">
        {/* Progress Bar */}
        <div className="mb-8 px-4">
          <div className="flex justify-between text-xs font-semibold text-blue-600 mb-2 uppercase tracking-wider">
            <span>Question {currentStep + 1} of {totalQuestions}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <div className="h-2 w-full bg-white/50 backdrop-blur-sm rounded-full overflow-hidden border border-white/20">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-blue-600 rounded-full"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentStep}-${currentSubStep}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white/80 backdrop-blur-xl border border-white/40 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden"
          >
            {/* Background Accent */}
            <div className="absolute top-0 right-0 -tr-1/4 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl" />

            <div className="relative">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-12 min-h-[100px] flex items-center justify-center text-center">
                {questionToShow.text}
              </h2>

              <div className={questionToShow.options ? "flex flex-col gap-4" : "grid grid-cols-1 md:grid-cols-2 gap-4"}>
                {questionToShow.options ? (
                  questionToShow.options.map((option: any) => (
                    <Button
                      key={option.value}
                      size="lg"
                      className="h-16 text-lg font-semibold rounded-2xl bg-white hover:bg-blue-50 text-gray-900 border-2 border-gray-100 hover:border-blue-200 shadow-sm hover:shadow-md transition-all flex items-center justify-between px-6 group"
                      onClick={() => handleAnswer(option.value)}
                      disabled={loading}
                    >
                      <span className="flex-1 text-center">{option.label}</span>
                      <ArrowRight className="opacity-0 group-hover:opacity-100 transition-opacity ml-2" size={20} />
                    </Button>
                  ))
                ) : (
                  <>
                    <Button
                      size="lg"
                      className="h-20 text-xl font-bold rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-blue-200/50 transition-all border-none"
                      onClick={() => handleAnswer(true)}
                      disabled={loading}
                    >
                      <Check className="mr-3" size={28} />
                      YES
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-20 text-xl font-bold rounded-2xl border-2 border-gray-200 hover:bg-gray-50 text-gray-600 hover:text-gray-900 transition-all"
                      onClick={() => handleAnswer(false)}
                      disabled={loading}
                    >
                      <X className="mr-3 text-red-500" size={28} />
                      NO
                    </Button>
                  </>
                )}
              </div>

              <div className="mt-12 flex justify-between items-center bg-gray-50/50 rounded-2xl p-4">
                <Button
                  variant="ghost"
                  className="text-gray-500 hover:text-gray-900"
                  disabled={(currentStep === 0 && currentSubStep === -1) || loading}
                  onClick={() => {
                    if (currentSubStep > 0) {
                      setCurrentSubStep(currentSubStep - 1);
                    } else if (currentSubStep === 0) {
                      setCurrentSubStep(-1);
                    } else {
                      setCurrentStep(currentStep - 1);
                      // If the previous question had sub-questions and was answered YES, we should ideally go to the last sub-question.
                      // But for simplicity, we'll just go back to the main question.
                    }
                  }}
                >
                  <ArrowLeft className="mr-2" size={18} />
                  Previous
                </Button>
                <span className="text-xs text-gray-400 font-medium">Answer accurately for the best clinical guidance</span>
              </div>
            </div>

            {loading && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-10 rounded-3xl">
                <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
                <p className="text-lg font-bold text-gray-900">Calculating your risk...</p>
                <p className="text-sm text-gray-500">Processing medical data</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
