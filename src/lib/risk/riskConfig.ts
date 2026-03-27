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
        HIGH: "Immediate medical evaluation is strongly advised. Early diagnosis can significantly improve outcomes.",
        MEDIUM: "Some symptoms need evaluation. A doctor consultation is recommended.",
        LOW: "Currently low cancer risk indicators. Maintain routine screening.",
    },
};
