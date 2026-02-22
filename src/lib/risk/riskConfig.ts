export type RiskBucket = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface RiskConfig {
    buckets: Record<RiskBucket, string>;
    recommendedActions: Record<RiskBucket, string>;
}

export const riskConfig: RiskConfig = {
    buckets: {
        LOW: "0-2",
        MEDIUM: "3-5",
        HIGH: ">=6",
        URGENT: "URGENT SYMPTOM DETECTED",
    },
    recommendedActions: {
        URGENT: "Same day doctor consultation",
        HIGH: "Doctor review within 48-72 hours",
        MEDIUM: "Doctor visit within 7 days",
        LOW: "Lifestyle advice and routine screening",
    },
};
