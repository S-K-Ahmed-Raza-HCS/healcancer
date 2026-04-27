import { Question } from "./menQuestions";

export const womenQuestions: Question[] = [
  // Q1
  {
    id: "q1",
    text: "Any lump or swelling (breast, armpit, neck, groin)?",
    set: "S1",
    applicableTo: ["female"],
    options: [
      { label: "Hard, painless, growing + skin change/discharge", value: 8 },
      { label: "Hard or painless, no skin change", value: 5 },
      { label: "Soft, tender", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q2 (Women Only)
  {
    id: "q2",
    text: "Abnormal vaginal bleeding?",
    set: "S1",
    applicableTo: ["female"],
    options: [
      { label: "Post-menopausal or post-coital", value: 8 },
      { label: "Heavy / recurrent", value: 5 },
      { label: "Occasional", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q3
  {
    id: "q3",
    text: "Blood in cough, stool, or urine?",
    set: "S1",
    applicableTo: ["female"],
    options: [
      { label: "Visible + repeated, multiple sites", value: 8 },
      { label: "Visible + repeated, single site", value: 6 },
      { label: "Occasional / trace", value: 3 },
      { label: "None", value: 0 }
    ]
  },

  // Q15 (child of Q3)
  {
    id: "q15",
    text: "How severe is the bleeding?",
    set: "S1",
    applicableTo: ["female"],
    parent: "q3",
    showIf: (a) => a.q3 > 0,
    options: [
      { label: "Visible & repeated", value: 4 },
      { label: "Occasional", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q16
  {
    id: "q16",
    text: "Persistent lump anywhere in body?",
    set: "S1",
    applicableTo: ["female"],
    options: [
      { label: "Hard, painless, growing", value: 4 },
      { label: "Small, soft, stable", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q4
  {
    id: "q4",
    text: "Mouth ulcer lasting more than 3 weeks?",
    set: "S2",
    applicableTo: ["female"],
    options: [
      { label: ">3 weeks + tobacco + swallowing issue", value: 6 },
      { label: ">3 weeks + tobacco", value: 4 },
      { label: ">3 weeks only", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q5
  {
    id: "q5",
    text: "Unexplained weight loss or fatigue?",
    set: "S2",
    applicableTo: ["female"],
    options: [
      { label: ">5kg + severe fatigue", value: 5 },
      { label: ">5kg loss", value: 3 },
      { label: "Mild loss or fatigue", value: 1 },
      { label: "None", value: 0 }
    ]
  },

  // Q13
  {
    id: "q13",
    text: "How much weight loss?",
    set: "S2",
    applicableTo: ["female"],
    parent: "q5",
    showIf: (a) => a.q5 > 0,
    options: [
      { label: ">5kg", value: 4 },
      { label: "<5kg", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q14
  {
    id: "q14",
    text: "Fatigue severity?",
    set: "S2",
    applicableTo: ["female"],
    parent: "q5",
    showIf: (a) => a.q5 > 0,
    options: [
      { label: "Severe", value: 4 },
      { label: "Moderate", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q6
  {
    id: "q6",
    text: "Persistent abdominal, pelvic symptoms or bloating?",
    set: "S2",
    applicableTo: ["female"],
    options: [
      { label: "Daily >2 weeks", value: 4 },
      { label: "Occasional >2 weeks", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q7
  {
    id: "q7",
    text: "Bowel changes or difficulty swallowing?",
    set: "S2",
    applicableTo: ["female"],
    options: [
      { label: "Progressive difficulty", value: 5 },
      { label: "Persistent", value: 3 },
      { label: "Occasional", value: 1 },
      { label: "None", value: 0 }
    ]
  },

  // Q8
  {
    id: "q8",
    text: "Skin mole changes?",
    set: "S3",
    applicableTo: ["female"],
    options: [
      { label: "Multiple ABCDE changes", value: 4 },
      { label: "Minor changes", value: 2 },
      { label: "None", value: 0 }
    ]
  },

  // Q9Q10
  {
    id: "q9q10",
    text: "Cancer screening status (Pap smear, Mammogram)?",
    set: "S3",
    applicableTo: ["female"],
    options: [
      { label: "Never or >3 years", value: 3 },
      { label: "One test done", value: 1 },
      { label: "Up to date", value: 0 }
    ]
  },

  // Q11
  {
    id: "q11",
    text: "Family history of cancer?",
    set: "S3",
    applicableTo: ["female"],
    options: [
      { label: "Strong genetic history (e.g., BRCA)", value: 4 },
      { label: "First-degree", value: 2 },
      { label: "Second-degree", value: 1 },
      { label: "None", value: 0 }
    ]
  },

  // Q12
  {
    id: "q12",
    text: "Tobacco or alcohol use?",
    set: "S3",
    applicableTo: ["female"],
    options: [
      { label: "Heavy use", value: 4 },
      { label: "Moderate", value: 3 },
      { label: "Past", value: 1 },
      { label: "None", value: 0 }
    ]
  }
];
