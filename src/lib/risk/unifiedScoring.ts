import { RiskBucket } from "./riskConfig";

export interface UnifiedScoringInput {
    gender: "MEN" | "WOMEN";
    age: number;
    points: Record<string, number>;
}

export interface UnifiedScoringResult {
    score: number;
    bucket: RiskBucket;
    reasons: string[];
    overrideTriggered: boolean;
    flags: string[];
}

export function calculateUnifiedRisk(input: UnifiedScoringInput): UnifiedScoringResult {
    const { gender, points } = input;
    const isFemale = gender === "WOMEN";

    const getPoints = (id: string) => points[id] || 0;

    const q1 = getPoints("q1");
    const q2 = isFemale ? getPoints("q2") : 0;
    const q3 = getPoints("q3");
    const q4 = getPoints("q4");
    const q5 = getPoints("q5");
    const q6 = getPoints("q6");
    const q7 = getPoints("q7");
    const q8 = getPoints("q8");
    const q9q10 = getPoints("q9q10") || getPoints("q9_10");
    const q11 = getPoints("q11");
    const q12 = getPoints("q12");
    const q13 = getPoints("q13");
    const q14 = getPoints("q14");
    const q15 = getPoints("q15");
    const q16 = getPoints("q16");

    // Sets Calculation
    const S1 = q1 + q2 + q3 + q15 + q16;
    const S2 = q4 + q5 + q6 + q7 + q13 + q14;
    const S3_base = q8 + q9q10 + q11 + q12;

    const reasons: string[] = [];
    const flags: string[] = [];
    let overrideTriggered = false;

    // Multipliers
    let m1Effect = 0;
    if (q11 >= 4 && (S1 > 0 || S2 > 3)) {
        m1Effect = 6;
        reasons.push("Bonus: Strong family history with active symptoms (+6 to S3).");
    }

    let m2Effect = 0;
    if (q12 >= 4 && q4 > 0) {
        m2Effect = 4;
        reasons.push("Bonus: Tobacco use with oral lesions (+4 to S3).");
    }

    const S3 = S3_base + m1Effect + m2Effect;

    // Total Score
    const TOTAL = S1 + S2 + S3;

    // Investigation flag
    if (q9q10 >= 3 && (S1 >= 5 || S2 >= 5)) {
        flags.push("URGENT_SCREENING_AND_INVESTIGATION");
        reasons.push("Flag: Urgent screening and investigation recommended.");
    }

    // Overrides
    if (q2 >= 8) {
        overrideTriggered = true;
        reasons.push("Post-menopausal or post-coital bleeding (OV1).");
    }
    if (q3 >= 6) {
        overrideTriggered = true;
        reasons.push("Repeated or multi-site blood detected (OV2).");
    }
    if (q1 >= 8) {
        overrideTriggered = true;
        reasons.push("Severe breast lump/swelling characteristics detected (OV3).");
    }
    if (q7 >= 5) {
        overrideTriggered = true;
        reasons.push("Progressive worsening of bowel or swallowing habits (OV4).");
    }
    if (q4 >= 6) {
        overrideTriggered = true;
        reasons.push("High-risk oral ulcer pattern (OV5).");
    }
    if (q6 >= 4 && q2 >= 5) {
        overrideTriggered = true;
        reasons.push("Gynecological malignancy pattern detected (OV6).");
    }
    if (q5 >= 3 && q14 >= 4 && S1 > 0) {
        overrideTriggered = true;
        reasons.push("Systemic malignancy pattern (OV7).");
    }

    // Thresholds
    let bucket: RiskBucket = "NONE";

    if (overrideTriggered) {
        bucket = "HIGH";
    } else if (S1 >= 8 || (S1 >= 5 && S2 >= 6) || TOTAL >= 28 || TOTAL >= 18) {
        bucket = "HIGH";
    } else if (S2 >= 8 || (S2 >= 5 && S3 >= 4) || TOTAL >= 12 || S2 >= 3 || (S2 >= 2 && S3 >= 3) || TOTAL >= 6) {
        bucket = "MEDIUM";
    } else if (TOTAL > 0) {
        bucket = "LOW";
    } else if (TOTAL === 0) {
        bucket = "NONE";
    }

    return {
        score: TOTAL,
        bucket,
        reasons,
        overrideTriggered,
        flags
    };
}
