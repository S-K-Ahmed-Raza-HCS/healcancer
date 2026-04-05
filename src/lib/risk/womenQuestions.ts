import { Question } from "./menQuestions";

export const womenQuestions: Question[] = [
    { id: "q1", text: "New lump or swelling in breast or armpit?" },
    { id: "q2", text: "Unexpected vaginal bleeding or bleeding after menopause?" },
    { id: "q3", text: "Any blood in cough, stool or urine?" },
    { id: "q4", text: "Mouth ulcer not healed for more than 3 weeks?" },
    { id: "q5", text: "Unexplained weight loss or severe fatigue?" },
    { id: "q6", text: "Persistent bloating, pelvic pain or feeling full quickly?" },
    { id: "q7", text: "Change in bowel habits or trouble swallowing?" },
    { id: "q8", text: "New or changing skin mole?" },
    { id: "q9", text: "Ever had Pap/HPV test?" },
    { id: "q10", text: "Last mammogram done?" },
    { id: "q11", text: "Family history of cancer?" },
    { id: "q12", text: "Smoking or heavy alcohol use?" },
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
