import { RiskBucket } from "./riskConfig";
import { ScoringInput, ScoringResult } from "./menScoring";

export function computeRiskWomen(input: ScoringInput): ScoringResult {
    const { age, answers } = input;
    let score = 0;
    let reasons: string[] = [];
    let bucket: RiskBucket = "LOW";

    // Urgent symptoms (q1-q5)
    const urgentQuestions = ["q1", "q2", "q3", "q4", "q5"];
    const hasUrgentSymptom = urgentQuestions.some((id) => answers[id]);

    if (hasUrgentSymptom) {
        bucket = "URGENT";
        urgentQuestions.forEach((id) => {
            if (answers[id]) {
                if (id === "q1") reasons.push("New lump or swelling in breast or armpit detected.");
                if (id === "q2") reasons.push("Unexpected vaginal bleeding or bleeding after menopause.");
                if (id === "q3") reasons.push("Blood detected in cough, stool, or urine.");
                if (id === "q4") reasons.push("Mouth ulcer not healed for more than 3 weeks.");
                if (id === "q5") reasons.push("Unexplained weight loss or severe fatigue.");
            }
        });
        // Return early for urgent symptoms as requested
        return {
            bucket: "URGENT",
            score: null as any, // Scoring is bypassed for urgent symptoms
            reasons,
        };
    }

    // Point System for Symptoms
    if (answers["q6"]) {
        score += 2;
        reasons.push("Persistent bloating, pelvic pain, or feeling full quickly.");
    }
    if (answers["q7"]) {
        score += 2;
        reasons.push("Change in bowel habits or trouble swallowing.");
    }
    if (answers["q8"]) {
        score += 1;
        reasons.push("New or changing skin mole detected.");
    }

    // New risk factors
    if (answers["q13"]) {
        score += 3;
        reasons.push("Could indicate serious involvement.");
    }
    if (answers["q14"]) {
        score += 5;
        reasons.push("Highest recurrence risk.");
    }
    if (answers["q15"]) {
        score += 2;
        reasons.push("Moderate suspicion.");
    }
    if (answers["q16"]) {
        score += 4;
        reasons.push("Strong red flag.");
    }

    // Extra Risk Rules
    if (age >= 50) {
        score += 1;
        reasons.push("Age 50 or above (increased risk factor).");
    }

    // Pap test rule (q9: ever had Pap/HPV test?)
    // If NO, it's a risk factor
    if (!answers["q9"]) {
        score += 1;
        reasons.push("Overdue or never had a Pap/HPV test.");
    }

    // Mammogram rule (q10: Last mammogram done?)
    // If NO and age >= 40, it's a risk factor
    if (age >= 40 && !answers["q10"]) {
        score += 1;
        reasons.push("Age 40+ without recent or regular mammogram.");
    }

    if (answers["q11"]) {
        score += 3;
        reasons.push("Positive family history of cancer.");
    }

    if (answers["q12"]) {
        score += 1;
        reasons.push("History of smoking or heavy alcohol use.");
    }

    // Determine bucket
    if (score >= 6 || answers["q14"]) bucket = "HIGH";
    else if (score >= 3) bucket = "MEDIUM";
    else bucket = "LOW";

    return {
        score,
        bucket,
        reasons,
    };
}
