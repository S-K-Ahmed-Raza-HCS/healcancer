import { RiskBucket } from "./riskConfig";
import { ScoringInput, ScoringResult } from "./menScoring";

export function computeRiskWomen(input: ScoringInput): ScoringResult {
    const { age, answers } = input;
    let score = 0;
    let reasons: string[] = [];
    let bucket: RiskBucket = "LOW";

    // Urgent symptoms (Legacy boolean questions q2-q5, q1 handled separately)
    // Urgent symptoms (Legacy boolean questions q3-q5, q1 and q2 handled separately)
    // Urgent symptoms (Legacy boolean questions q5, q1-q4 handled separately)
    const urgentQuestions = ["q5"];
    
    urgentQuestions.forEach((id) => {
        if (answers[id] === true) {
            bucket = "URGENT";
            if (id === "q5") reasons.push("Unexplained weight loss or severe fatigue.");
        }
    });

    // Breast Lump Sub-questions Group (q1)
    if (answers["q1"] === true) {
        let q1Score = 0;
        if (answers["q1_lump"]) {
            q1Score += 3;
            reasons.push("New lump or swelling in breast/armpit detected (+3).");
        }
        if (answers["q1_duration"]) {
            q1Score += 2;
            reasons.push("Lump duration exceeds 2 weeks (+2).");
        }
        if (answers["q1_painless"]) {
            q1Score += 2;
            reasons.push("Painless nature of the lump (important cancer sign) (+2).");
        }
        if (answers["q1_skin"]) {
            q1Score += 2;
            reasons.push("Skin color change or dimpling around the breast (+2).");
        }
        if (answers["q1_discharge"]) {
            q1Score += 3;
            reasons.push("Nipple discharge (especially bloody) detected (+3).");
        }

        score += q1Score;
        if (q1Score >= 7) {
            bucket = "URGENT";
        }
    }

    // Vaginal Bleeding Sub-questions Group (q2)
    if (answers["q2"] === true) {
        let q2Score = 0;
        
        // Automated Age Check for Q2
        if (age > 40) {
            q2Score += 1;
            reasons.push("Age over 40 with abnormal bleeding (+1).");
        }

        if (answers["q2_postmeno"]) {
            q2Score += 4;
            reasons.push("Post-menopausal bleeding detected (significant indicator) (+4).");
            bucket = "URGENT"; 
        }

        if (answers["q2_duration"]) {
            q2Score += 2;
            reasons.push("Vaginal bleeding duration exceeds 2 weeks (+2).");
        }

        score += q2Score;
    }

    // Blood Findings Sub-questions Group (q3)
    if (answers["q3"] === true) {
        let q3Score = 0;
        const locations = [
            answers["q3_cough"], 
            answers["q3_stool"], 
            answers["q3_urine"]
        ].filter(Boolean).length;

        if (locations > 1) {
            q3Score += 5;
            reasons.push(`Blood detected in multiple locations (${locations}) (+5).`);
            bucket = "URGENT";
        } else {
            if (answers["q3_cough"]) reasons.push("Blood detected in cough.");
            if (answers["q3_stool"]) reasons.push("Blood detected in stool.");
            if (answers["q3_urine"]) reasons.push("Blood detected in urine.");
        }

        if (answers["q3_duration"]) {
            q3Score += 2;
            reasons.push("Presence of blood for more than 1 week (+2).");
        }
        if (answers["q3_breathing"]) {
            q3Score += 2;
            reasons.push("Difficulty breathing associated with cough (+2).");
        }
        if (answers["q3_pain_uri"]) {
            q3Score += 1;
            reasons.push("Pain experienced during urination (+1).");
        }

        score += q3Score;
        if (q3Score >= 5) {
            bucket = "URGENT";
        }
    }

    // Mouth Ulcer Sub-questions Group (q4)
    if (answers["q4"] === true) {
        let q4Score = 0;
        if (answers["q4_swallowing"]) {
            q4Score += 2;
            reasons.push("Pain or trouble swallowing with mouth ulcer (+2).");
        }
        if (answers["q4_eating"]) {
            q4Score += 1;
            reasons.push("Difficulty eating or chewing (+1).");
        }
        if (answers["q4_worsening"]) {
            q4Score += 1;
            reasons.push("Mouth ulcer symptoms worsening or not improving (+1).");
        }
        score += q4Score;
    }

    // Note: If any urgent symptoms detected above, bucket is already set.
    // We continue scoring to show the total risk level.

    // Point System for Symptoms
    if (answers["q6"] === true) {
        let q6Score = 0;
        const symptomsCount = [
            answers["q6_bloating"], 
            answers["q6_pain"], 
            answers["q6_fullness"]
        ].filter(Boolean).length;

        if (symptomsCount === 1) q6Score = 2;
        else if (symptomsCount === 2) q6Score = 3;
        else if (symptomsCount === 3) q6Score = 4;

        if (answers["q6_duration"] && q6Score < 4) {
            q6Score = 4;
            reasons.push("Pelvic/bloating symptoms lasting more than 2 weeks (+4).");
        } else if (symptomsCount > 0) {
            reasons.push(`${symptomsCount} ovarian/pelvic risk symptom(s) detected (+${q6Score}).`);
        }

        if (answers["q6_worsening"]) {
            q6Score += 1;
            reasons.push("Pelvic pain worsening or impacting food intake (+1).");
        }

        if (symptomsCount === 3) {
            bucket = "URGENT";
            reasons.push("Concurrent bloating, pelvic pain, and early fullness (URGENT).");
        }
        
        score += q6Score;
    }

    // Point System for Digestive/Swallowing (q7 handles its own scoring now)
    if (answers["q7"] === true) {
        let q7Score = 0;
        const symptomsCount = [
            answers["q7_bowel"], 
            answers["q7_swallowing"]
        ].filter(Boolean).length;

        if (symptomsCount === 1) q7Score = 2;
        else if (symptomsCount === 2) q7Score = 4;

        if (symptomsCount > 0) {
            reasons.push(`${symptomsCount} digestive/swallowing risk symptom(s) detected (+${q7Score}).`);
        }

        if (answers["q7_duration"]) {
            q7Score += 1;
            reasons.push("Digestive symptoms persistent for more than 2 weeks (+1).");
        }

        if (answers["q7_associated"]) {
            q7Score += 2;
            reasons.push("Associated complications (blood or weight loss) detected (+2).");
        }

        // Urgent flag: persistent swallowing trouble or swallowing trouble with complications
        if (answers["q7_swallowing"] && (answers["q7_duration"] || answers["q7_associated"])) {
            bucket = "URGENT";
            reasons.push("Persistent or complicated trouble swallowing detected (URGENT).");
        }
        
        score += q7Score;
    }

    // Skin Mole Sub-questions Group (q8 handles its own scoring now)
    if (answers["q8"] === true) {
        let q8Score = 0;
        let clearChange = false;

        if (answers["q8_abc"]) {
            q8Score += 2;
            reasons.push("Mole is changing in size, color, shape, or feel (+2).");
            clearChange = true;
        }
        if (answers["q8_warning"]) {
            q8Score += 2;
            reasons.push("Mole has irregular borders, uneven color, bleeding, or itching (+2).");
            clearChange = true;
        }
        if (answers["q8_rapid"]) {
            q8Score += 1;
            reasons.push("Rapid transformation of the skin mole (+1).");
            clearChange = true;
        }

        if (clearChange) {
            bucket = "URGENT";
            reasons.push("Clear ABCDE-type warning signs in skin mole (URGENT).");
        }
        
        score += q8Score;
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

    // Removed early return for URGENT to allow score accumulation as requested.
    // If bucket is URGENT, it will stay URGENT unless we want a specific override.

    // Extra Risk Rules
    if (age >= 50) {
        score += 1;
        reasons.push("Age 50 or above (increased risk factor).");
    }

    // Pap test rule (q9 profile)
    if (answers["q9"]) {
        const q9Val = answers["q9"];
        let q9Score = 0;
        
        if (q9Val === "overdue_unsure") {
            q9Score = 1;
            reasons.push("Pap/HPV test is overdue or results are unsure (+1).");
        } else if (q9Val === "never") {
            if (age >= 21) {
                q9Score = 3;
                reasons.push("Never screened for Pap/HPV with age 21+ (+3).");
            } else {
                q9Score = 2;
                reasons.push("Never screened for Pap/HPV (+2).");
            }

            // Urgent flag: never screened and also has symptoms
            const hasSymptom = [
                answers["q1"], answers["q2"], answers["q3"], answers["q4"],
                answers["q6"], answers["q7"], answers["q8"],
                answers["q13"] && answers["q13"] !== "none",
                answers["q14"] && answers["q14"] !== "none",
                answers["q15"] && answers["q15"] !== "none",
                answers["q16"] && answers["q16"] !== "none"
            ].some(val => val === true || (typeof val === 'string' && val !== 'none'));

            if (hasSymptom) {
                bucket = "URGENT";
                reasons.push("No screening history while experiencing existing symptoms (URGENT).");
            }
        }
        score += q9Score;
    }

    // Mammogram rule (q10: Last mammogram done?)
    // If NO and age >= 40, it's a risk factor
    if (age >= 40 && !answers["q10"]) {
        score += 1;
        reasons.push("Age 40+ without recent or regular mammogram.");
    }

    // Family history rule (q11 profile)
    if (answers["q11"]) {
        const q11Val = answers["q11"];
        let q11Score = 0;
        
        if (q11Val === "one_relative") {
            q11Score = 1;
            reasons.push("Individual family member with cancer history (+1).");
        } else if (q11Val === "first_degree_multiple") {
            q11Score = 2;
            reasons.push("First-degree or multiple family relatives with cancer history (+2).");
        } else if (q11Val === "young_age_hereditary") {
            q11Score = 3;
            reasons.push("History of early-age cancer or hereditary patterns in the family (+3).");
            bucket = "URGENT";
        } else if (q11Val === "inherited_syndrome_brca") {
            q11Score = 4;
            reasons.push("Known inherited cancer syndrome or BRCA history in the family (+4).");
            bucket = "URGENT";
        }
        score += q11Score;
    }

    // Lifestyle habits rule (q12 sub-questions)
    if (answers["q12"] === true) {
        let q12Score = 0;
        const smoke = answers["q12_smoking"];
        const alcohol = answers["q12_alcohol"];
        
        if (smoke && alcohol) {
            q12Score = 4;
            reasons.push("Synergistic risk from both tobacco and heavy alcohol use (+4).");
            bucket = "URGENT";
        } else if (smoke) {
            q12Score = 2;
            reasons.push("Tobacco smoking detected (+2).");
        } else if (alcohol) {
            q12Score = 2;
            reasons.push("Heavy alcohol consumption detected (+2).");
        }

        if (answers["q12_duration"]) {
            q12Score += 1;
            reasons.push("Long duration of substance use (>10 years) (+1).");
        }
        
        score += q12Score;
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
