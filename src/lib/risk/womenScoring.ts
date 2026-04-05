import { RiskBucket } from "./riskConfig";
import { ScoringInput, ScoringResult } from "./menScoring";

export function computeRiskWomen(input: ScoringInput): ScoringResult {
    const { age, answers } = input;
    let score = 0;
    let reasons: string[] = [];
    let bucket: RiskBucket = "LOW";

    // Urgent symptoms (Legacy boolean questions q1-q5)
    const urgentQuestions = ["q1", "q2", "q3", "q4", "q5"];
    const hasUrgentSymptom = urgentQuestions.some((id) => answers[id] === true);

    if (hasUrgentSymptom) {
        bucket = "URGENT";
        urgentQuestions.forEach((id) => {
            if (answers[id] === true) {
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
    if (answers["q6"] === true) {
        score += 2;
        reasons.push("Persistent bloating, pelvic pain, or feeling full quickly.");
    }
    if (answers["q7"] === true) {
        score += 2;
        reasons.push("Change in bowel habits or trouble swallowing.");
    }
    if (answers["q8"] === true) {
        score += 1;
        reasons.push("New or changing skin mole detected.");
    }

    // New clinical indicators (q13-q16) - Multi-choice
    // Q13: Unexplained weight loss
    if (answers["q13"] === "significant_loss") {
        score += 4;
        reasons.push("Significant unexplained weight loss (>5kg).");
        bucket = "URGENT"; // Override
    } else if (answers["q13"] === "mild_loss") {
        score += 2;
        reasons.push("Mild unexplained weight loss.");
    }

    // Q14: Persistent fatigue
    if (answers["q14"] === "severe_persistent") {
        score += 3;
        reasons.push("Severe persistent fatigue.");
    } else if (answers["q14"] === "moderate") {
        score += 2;
        reasons.push("Moderate persistent fatigue.");
    }

    // Q15: Unusual bleeding
    if (answers["q15"] === "visible_repeated") {
        score += 4;
        reasons.push("Visible or repeated unusual bleeding.");
        bucket = "URGENT"; // Override
    } else if (answers["q15"] === "occasional") {
        score += 2;
        reasons.push("Occasional unusual bleeding.");
    }

    // Q16: Persistent lump
    if (answers["q16"] === "hard_growing") {
        score += 4;
        reasons.push("Hard or growing persistent lump.");
        bucket = "URGENT"; // Override
    } else if (answers["q16"] === "small_stable") {
        score += 2;
        reasons.push("Small stable persistent lump.");
    }

    // If any override triggered, we can return early or continue to finish reasons
    if (bucket === "URGENT") {
        return {
            bucket: "URGENT",
            score: null as any,
            reasons,
        };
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

    if (answers["q11"] === true) {
        score += 3;
        reasons.push("Positive family history of cancer.");
    }

    if (answers["q12"] === true) {
        score += 1;
        reasons.push("History of smoking or heavy alcohol use.");
    }

    // Determine bucket
    if (score >= 6) bucket = "HIGH";
    else if (score >= 3) bucket = "MEDIUM";
    else bucket = "LOW";

    return {
        score,
        bucket,
        reasons,
    };
}
