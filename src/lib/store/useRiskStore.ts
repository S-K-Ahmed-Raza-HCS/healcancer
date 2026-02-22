import { create } from "zustand";
import { persist } from "zustand/middleware";
import { RiskBucket } from "../risk/riskConfig";

export interface UserProfile {
    name: string;
    age: number;
    phone: string;
}

export interface RiskResult {
    bucket: RiskBucket;
    score: number | null;
    reasons: string[];
    recommendedAction: string;
}

interface RiskState {
    gender: "MEN" | "WOMEN" | null;
    profile: UserProfile | null;
    answers: Record<string, boolean>;
    result: RiskResult | null;
    currentStep: number;

    // Actions
    setGender: (gender: "MEN" | "WOMEN") => void;
    setProfile: (profile: UserProfile) => void;
    setAnswer: (questionId: string, answer: boolean) => void;
    setResult: (result: RiskResult) => void;
    setCurrentStep: (step: number) => void;
    reset: () => void;
}

export const useRiskStore = create<RiskState>()(
    persist(
        (set) => ({
            gender: null,
            profile: null,
            answers: {},
            result: null,
            currentStep: 0,

            setGender: (gender) => set({ gender }),
            setProfile: (profile) => set({ profile }),
            setAnswer: (questionId, answer) =>
                set((state) => ({
                    answers: { ...state.answers, [questionId]: answer },
                })),
            setResult: (result) => set({ result }),
            setCurrentStep: (step) => set({ currentStep: step }),
            reset: () =>
                set({
                    gender: null,
                    profile: null,
                    answers: {},
                    result: null,
                    currentStep: 0,
                }),
        }),
        {
            name: "risk-analysis-storage",
        }
    )
);
