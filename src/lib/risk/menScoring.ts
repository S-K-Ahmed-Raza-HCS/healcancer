import { RiskBucket } from "./riskConfig";

export interface ScoringInput {
    age: number;
    answers: Record<string, any>;
}

export interface ScoringResult {
    score: number;
    bucket: RiskBucket;
    reasons: string[];
}

export function calculateMenRisk(input: ScoringInput): ScoringResult {
    const { age, answers } = input;
    let score = 0;
    let reasons: string[] = [];
    let bucket: RiskBucket = "LOW";

    // Urgent symptoms (Legacy boolean questions)
    const urgentQuestions = ["q1", "q2", "q4", "q5"];
    const hasUrgentSymptom = urgentQuestions.some((id) => answers[id] === true);

    if (hasUrgentSymptom) {
        bucket = "URGENT";
        urgentQuestions.forEach((id) => {
            if (answers[id] === true) {
                if (id === "q1") reasons.push("New lump or swelling in testicle/groin/scrotum detected.");
                if (id === "q2") reasons.push("Unexplained blood in cough, stool, urine, or semen.");
                if (id === "q4") reasons.push("Mouth ulcer not healed for more than 3 weeks.");
                if (id === "q5") reasons.push("Unexplained weight loss or severe fatigue.");
            }
        });
    }

    // Major points (4 points each)
    urgentQuestions.forEach((id) => {
        if (answers[id] === true) score += 4;
    });

    // Moderate points (2 points each)
    const moderateQuestions = ["q3", "q6", "q7"];
    moderateQuestions.forEach((id) => {
        if (answers[id] === true) {
            score += 2;
            if (id === "q3") reasons.push("Persistent difficulty or pain while passing urine.");
            if (id === "q6") reasons.push("Persistent belly pain, bloating or pelvic pain.");
            if (id === "q7") reasons.push("Change in bowel habits or trouble swallowing.");
        }
    });

    // Minor points (1 point each)
    if (answers["q8"] === true) {
        score += 1;
        reasons.push("New or changing skin mole.");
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

    // Extra risk factors
    if (age >= 50) {
        score += 1;
        reasons.push("Age 50 or above (increased risk factor).");
    }

    if (age >= 45 && !answers["q9"]) {
        score += 1;
        reasons.push("Age 45+ without recent colonoscopy or stool test.");
    }

    if (age >= 50 && !answers["q10"]) {
        score += 1;
        reasons.push("Age 50+ without recent prostate check or PSA test.");
    }

    if (answers["q11"] === true) {
        score += 3;
        reasons.push("Positive family history of cancer.");
    }

    if (answers["q12"] === true) {
        score += 1;
        reasons.push("Exposure to smoking, heavy alcohol, or carcinogens.");
    }

    // Determine bucket if not already URGENT
    if (bucket !== "URGENT") {
        if (score >= 6) bucket = "HIGH";
        else if (score >= 3) bucket = "MEDIUM";
        else bucket = "LOW";
    }

    return {
        score,
        bucket,
        reasons,
    };
}
