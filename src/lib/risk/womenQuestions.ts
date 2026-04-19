import { Question } from "./menQuestions";

export const womenQuestions: Question[] = [
    { 
        id: "q1", 
        text: "New lump or swelling in breast or armpit?",
        subQuestions: [
            { id: "q1_lump", text: "Is the lump present (any size)?" },
            { id: "q1_duration", text: "Has the lump been present for more than 2 weeks?" },
            { id: "q1_painless", text: "Is the lump painless?" },
            { id: "q1_skin", text: "Have you noticed skin color change or dimpling around the area?" },
            { id: "q1_discharge", text: "Is there any nipple discharge (especially if bloody)?" }
        ]
    },
    { 
        id: "q2", 
        text: "Unexpected vaginal bleeding or bleeding after menopause?",
        subQuestions: [
            { id: "q2_postmeno", text: "Is this post-menopausal bleeding?" },
            { id: "q2_duration", text: "Has the bleeding lasted for more than 2 weeks?" }
        ]
    },
    { 
        id: "q3", 
        text: "Any blood in cough, stool or urine?",
        subQuestions: [
            { id: "q3_cough", text: "Did you notice blood in your cough?" },
            { id: "q3_stool", text: "Did you notice blood in your stool?" },
            { id: "q3_urine", text: "Did you notice blood in your urine?" },
            { id: "q3_duration", text: "Has this symptom lasted for more than 1 week?" },
            { id: "q3_breathing", text: "Do you have difficulty breathing with the cough?" },
            { id: "q3_pain_uri", text: "Do you experience pain during urination?" }
        ]
    },
    { 
        id: "q4", 
        text: "Mouth ulcer not healed for more than 3 weeks?",
        subQuestions: [
            { id: "q4_swallowing", text: "Do you experience pain while swallowing or trouble swallowing?" },
            { id: "q4_eating", text: "Do you have difficulty eating or chewing?" },
            { id: "q4_worsening", text: "Are the symptoms getting worse or not improving?" }
        ]
    },
    { id: "q5", text: "Unexplained weight loss or severe fatigue?" },
    { 
        id: "q6", 
        text: "Persistent bloating, pelvic pain or feeling full quickly?",
        subQuestions: [
            { id: "q6_bloating", text: "Do you experience persistent bloating?" },
            { id: "q6_pain", text: "Do you have pelvic or abdominal pain?" },
            { id: "q6_fullness", text: "Do you feel full quickly after eating small amounts?" },
            { id: "q6_duration", text: "Have these symptoms lasted for more than 2 weeks?" },
            { id: "q6_worsening", text: "Is the pain getting worse or affecting your food intake?" }
        ]
    },
    { 
        id: "q7", 
        text: "Change in bowel habits or trouble swallowing?",
        subQuestions: [
            { id: "q7_bowel", text: "Have you noticed a persistent change in your bowel habits?" },
            { id: "q7_swallowing", text: "Do you have trouble swallowing?" },
            { id: "q7_duration", text: "Have these symptoms been ongoing for more than 2 weeks?" },
            { id: "q7_associated", text: "Have you noticed blood in stool, coughing up blood, or major weight loss?" }
        ]
    },
    { 
        id: "q8", 
        text: "New or changing skin mole?",
        subQuestions: [
            { id: "q8_abc", text: "Is the mole changing in size, color, shape, or feel?" },
            { id: "q8_warning", text: "Does it have an irregular border, uneven color, bleeding, or itching?" },
            { id: "q8_rapid", text: "Has the change been rapid?" }
        ]
    },
    { 
        id: "q9", 
        text: "Ever had Pap/HPV test?",
        options: [
            { value: "up_to_date", label: "Yes, normal and up to date" },
            { value: "overdue_unsure", label: "Yes, but overdue / unsure result" },
            { value: "never", label: "No / never done" }
        ]
    },
    { id: "q10", text: "Last mammogram done?" },
    { 
        id: "q11", 
        text: "Family history of cancer?",
        options: [
            { value: "none", label: "No family history" },
            { value: "one_relative", label: "One relative" },
            { value: "first_degree_multiple", label: "First-degree relative or multiple relatives" },
            { value: "young_age_hereditary", label: "Cancer at young age in the family / known hereditary pattern" },
            { value: "inherited_syndrome_brca", label: "Known inherited cancer syndrome or BRCA history" }
        ]
    },
    { 
        id: "q12", 
        text: "Smoking or heavy alcohol use?",
        subQuestions: [
            { id: "q12_smoking", text: "Do you smoke tobacco products?" },
            { id: "q12_alcohol", text: "Do you consume alcohol heavily?" },
            { id: "q12_duration", text: "Have you used tobacco or alcohol for a long duration (e.g., 10+ years)?" }
        ]
    },
    {
        id: "q13",
        text: "Have you experienced unexplained weight loss (more than 5 kg in the last 2–3 months)?",
        options: [
            { label: "Significant weight loss (>5kg)", value: "significant_loss" },
            { label: "Mild weight loss", value: "mild_loss" },
            { label: "No weight loss", value: "no" }
        ]
    },
    {
        id: "q14",
        text: "Do you have persistent fatigue or weakness that is not improving with rest?",
        options: [
            { label: "Severe & Persistent", value: "severe_persistent" },
            { label: "Moderate", value: "moderate" },
            { label: "No fatigue", value: "no" }
        ]
    },
    {
        id: "q15",
        text: "Have you noticed any unusual bleeding (coughing blood, blood in stool, urine, or abnormal vaginal bleeding)?",
        options: [
            { label: "Visible & repeated bleeding", value: "visible_repeated" },
            { label: "Occasional bleeding", value: "occasional" },
            { label: "No bleeding", value: "no" }
        ]
    },
    {
        id: "q16",
        text: "Do you have a persistent lump, mass, or thickening anywhere in your body?",
        options: [
            { label: "Hard or growing lump", value: "hard_growing" },
            { label: "Small & stable lump", value: "small_stable" },
            { label: "No lump", value: "no" }
        ]
    }
];
