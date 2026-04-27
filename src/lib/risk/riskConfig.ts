export type RiskBucket = "NONE" | "LOW" | "MEDIUM" | "HIGH";

export interface RiskConfig {
    buckets: Record<RiskBucket, string>;
    recommendedActions: Record<RiskBucket, string>;
}

export const riskConfig: RiskConfig = {
    buckets: {
        NONE: "0",
        LOW: "1-5",
        MEDIUM: "6-17",
        HIGH: ">=18",
    },
    recommendedActions: {
        HIGH: "Refer to oncology / specialist within 48-72 hours",
        MEDIUM: "Investigate within 1-2 weeks",
        LOW: "Lifestyle + screening + recall",
        NONE: "Routine screening",
    },
};
