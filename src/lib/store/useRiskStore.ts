import { create } from "zustand";
import { persist } from "zustand/middleware";
import { RiskBucket } from "../risk/riskConfig";

export interface UserProfile {
    name: string;
    age: number;
    phone: string;
    state?: string;
    lga?: string;
    program?: string;
}

export interface CampLocation {
    country: "Nigeria" | "India";
    state: string;
    lga?: string;
    program?: string;
}

export interface RiskResult {
    bucket: RiskBucket;
    score: number | null;
    reasons: string[];
    recommendedAction: string;
}

interface RiskState {
    gender: "MEN" | "WOMEN" | null;
    country: string | null;
    program: string | null;
    campLocation: CampLocation | null;
    profile: UserProfile | null;
    answers: Record<string, any>;
    result: RiskResult | null;
    currentStep: number;

    // Actions
    setGender: (gender: "MEN" | "WOMEN") => void;
    setCountry: (country: string) => void;
    setProgram: (program: string | null) => void;
    setCampLocation: (loc: CampLocation | null) => void;
    clearCampLocation: () => void;
    setProfile: (profile: UserProfile) => void;
    setAnswer: (questionId: string, answer: any) => void;
    setResult: (result: RiskResult) => void;
    setCurrentStep: (step: number) => void;
    reset: () => void;
}

export const useRiskStore = create<RiskState>()(
    persist(
        (set) => ({
            gender: null,
            country: null,
            program: null,
            campLocation: null,
            profile: null,
            answers: {},
            result: null,
            currentStep: 0,

            setGender: (gender) => set({ gender }),
            setCountry: (country) => set({ country }),
            setProgram: (program) => set({ program }),
            setCampLocation: (campLocation) => set({ campLocation }),
            clearCampLocation: () => set({ campLocation: null, program: null }),
            setProfile: (profile) => set({ profile }),
            setAnswer: (questionId, answer) =>
                set((state) => ({
                    answers: { ...state.answers, [questionId]: answer },
                })),
            setResult: (result) => set({ result }),
            setCurrentStep: (step) => set({ currentStep: step }),
            // Note: campLocation and program intentionally persist across patient resets for outreach workers
            reset: () =>
                set({
                    gender: null,
                    country: null,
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
