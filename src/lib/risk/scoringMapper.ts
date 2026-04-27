export function mapAnswersToPoints(answers: Record<string, any>): Record<string, number> {
    const points: Record<string, number> = {};

    // Iterate through all answers first and pass-through any that are already numbers
    for (const [key, value] of Object.entries(answers)) {
        if (typeof value === "number") {
            points[key] = value;
        }
    }

    // Q1 - Lump
    if (!("q1" in points)) {
        const q1 = answers["q1"];
        if (q1 === "hard_painless_growing" || q1 === "hard_painless_growing_skin") points["q1"] = 8;
        else if (q1 === "hard_stable") points["q1"] = 5;
        else if (q1 === "soft_tender") points["q1"] = 2;
        else points["q1"] = 0;
    }

    // Q2 - Vaginal Bleeding (Female Only)
    if (!("q2" in points)) {
        const q2 = answers["q2"];
        if (q2 === "post_meno_coital") points["q2"] = 8;
        else if (q2 === "heavy_recurrent") points["q2"] = 5;
        else if (q2 === "irregular_occasional") points["q2"] = 2;
        else points["q2"] = 0;
    }

    // Q3 - Blood
    if (!("q3" in points)) {
        const q3 = answers["q3"];
        if (q3 === "multiple_repeated") points["q3"] = 8;
        else if (q3 === "single_repeated") points["q3"] = 6;
        else if (q3 === "occasional") points["q3"] = 3;
        else points["q3"] = 0;
    }

    // Q4 - Mouth Ulcer
    if (!("q4" in points)) {
        const q4 = answers["q4"];
        if (q4 === "ulcer_tobacco_swallow") points["q4"] = 6;
        else if (q4 === "ulcer_tobacco") points["q4"] = 4;
        else if (q4 === "ulcer_only") points["q4"] = 2;
        else points["q4"] = 0;
    }

    // Q6 - Abdominal / Pelvic
    if (!("q6" in points)) {
        const q6 = answers["q6"];
        if (q6 === "daily_2w") points["q6"] = 4;
        else if (q6 === "occasional_2w") points["q6"] = 2;
        else points["q6"] = 0;
    }

    // Q7 - Bowel / Swallowing
    if (!("q7" in points)) {
        const q7 = answers["q7"];
        if (q7 === "progressive") points["q7"] = 5;
        else if (q7 === "persistent") points["q7"] = 3;
        else if (q7 === "occasional") points["q7"] = 1;
        else points["q7"] = 0;
    }

    // Q5 - Weight loss / fatigue
    if (!("q5" in points)) {
        const q5 = answers["q5"];
        if (q5 === "loss_fatigue") {
            points["q5"] = 5;
            if (!("q13" in points)) points["q13"] = 4;
            if (!("q14" in points)) points["q14"] = 4;
        } else if (q5 === "loss_only") {
            points["q5"] = 3;
            if (!("q13" in points)) points["q13"] = 4;
        } else if (q5 === "mild") {
            points["q5"] = 1;
            if (!("q13" in points)) points["q13"] = 2;
            if (!("q14" in points)) points["q14"] = 2;
        } else {
            points["q5"] = 0;
        }
    }

    // Q8 - Skin mole
    if (!("q8" in points)) {
        const q8 = answers["q8"];
        if (q8 === "abcde_signs") points["q8"] = 4;
        else if (q8 === "minor_change") points["q8"] = 2;
        else points["q8"] = 0;
    }

    // Q11 - Family history
    if (!("q11" in points)) {
        const q11 = answers["q11"];
        if (q11 === "strong_genetic") points["q11"] = 4;
        else if (q11 === "first_degree") points["q11"] = 2;
        else if (q11 === "second_degree") points["q11"] = 1;
        else points["q11"] = 0;
    }

    // Q12 - Tobacco / Alcohol
    if (!("q12" in points)) {
        const q12 = answers["q12"];
        if (q12 === "heavy") points["q12"] = 4;
        else if (q12 === "moderate") points["q12"] = 3;
        else if (q12 === "past") points["q12"] = 1;
        else points["q12"] = 0;
    }

    // Q9_10 - Screening
    if (!("q9_10" in points) && !("q9q10" in points)) {
        // Fallback for older data that might use q9_10
        const q9_10 = answers["q9_10"];
        if (q9_10 === "never_overdue") points["q9_10"] = 3;
        else if (q9_10 === "one_test") points["q9_10"] = 1;
        else points["q9_10"] = typeof q9_10 === "number" ? q9_10 : 0;
    }

    // Q15 - Unusual bleeding
    if (!("q15" in points)) {
        const q15 = answers["q15"];
        if (q15 === "visible_repeated") points["q15"] = 4;
        else if (q15 === "occasional") points["q15"] = 2;
        else points["q15"] = typeof q15 === "number" ? q15 : 0;
    }

    // Q16 - Persistent lump
    if (!("q16" in points)) {
        const q16 = answers["q16"];
        if (q16 === "hard_growing") points["q16"] = 4;
        else if (q16 === "small_stable") points["q16"] = 2;
        else points["q16"] = typeof q16 === "number" ? q16 : 0;
    }

    // Ensure all numeric keys that were in answers but didn't match legacy string checks are preserved
    for (const [key, value] of Object.entries(answers)) {
        if (typeof value === "number" && !(key in points)) {
            points[key] = value;
        }
    }

    return points;
}
