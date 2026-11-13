import { menQuestions, Question } from "./menQuestions";
import { womenQuestions } from "./womenQuestions";
import { mapAnswersToPoints } from "./scoringMapper";

export interface FormattedQuestionResponse {
  questionId: string;
  questionNumber: string; // e.g. "Q1", "Q3", "Q15"
  questionText: string;
  category: string; // "S1", "S2", "S3"
  categoryLabel: string;
  answerRaw: any;
  answerLabel: string;
  score: number;
  severity: "HIGH" | "MEDIUM" | "LOW" | "NORMAL";
  isAbnormal: boolean;
}

interface QuestionNode {
  id: string;
  text: string;
  options?: Array<{ label: string; value: string | number }>;
  subQuestions?: QuestionNode[];
  set?: string;
}

const flattenQuestions = (questions: QuestionNode[]) => {
  const map = new Map<
    string,
    {
      text: string;
      options: Record<string, string>;
      set?: string;
    }
  >();

  const traverse = (items: QuestionNode[]) => {
    items.forEach((item) => {
      const optMap: Record<string, string> = {};
      (item.options || []).forEach((opt) => {
        optMap[String(opt.value)] = opt.label;
      });

      map.set(item.id.toLowerCase(), {
        text: item.text,
        options: optMap,
        set: item.set,
      });

      if (item.subQuestions?.length) {
        traverse(item.subQuestions);
      }
    });
  };

  traverse(questions);
  return map;
};

const menQuestionMap = flattenQuestions(menQuestions as QuestionNode[]);
const womenQuestionMap = flattenQuestions(womenQuestions as QuestionNode[]);

// Common legacy slug dictionary for older assessments
const LEGACY_SLUG_LABELS: Record<string, string> = {
  hard_painless_growing: "Hard, painless, growing lump",
  hard_painless_growing_skin: "Hard, painless, growing + skin change / discharge",
  hard_stable: "Hard or painless, stable (no skin change)",
  soft_tender: "Soft, tender lump",
  post_meno_coital: "Post-menopausal or post-coital vaginal bleeding",
  heavy_recurrent: "Heavy / recurrent abnormal bleeding",
  irregular_occasional: "Irregular or occasional abnormal bleeding",
  multiple_repeated: "Visible + repeated blood across multiple sites",
  single_repeated: "Visible + repeated blood at single site",
  occasional: "Occasional / trace bleeding",
  ulcer_tobacco_swallow: "Ulcer >3 weeks + tobacco use + swallowing difficulty",
  ulcer_tobacco: "Ulcer >3 weeks + tobacco use",
  ulcer_only: "Ulcer >3 weeks only",
  loss_fatigue: "Unexplained >5kg weight loss + severe fatigue",
  loss_only: "Unexplained >5kg weight loss",
  mild: "Mild weight loss or fatigue",
  daily_2w: "Daily abdominal/pelvic symptoms >2 weeks",
  occasional_2w: "Occasional abdominal/pelvic symptoms >2 weeks",
  progressive: "Progressive difficulty swallowing / bowel changes",
  persistent: "Persistent swallowing or bowel changes",
  abcde_signs: "Multiple ABCDE skin mole changes",
  minor_change: "Minor skin mole change",
  strong_genetic: "Strong genetic family history of cancer",
  first_degree: "First-degree relative with cancer",
  second_degree: "Second-degree relative with cancer",
  heavy: "Heavy tobacco or alcohol use",
  moderate: "Moderate tobacco or alcohol use",
  past: "Past tobacco or alcohol use",
  never_overdue: "Never screened or overdue (>3 years)",
  one_test: "One cancer screening test completed",
  visible_repeated: "Visible and repeated symptoms",
  hard_growing: "Hard, painless, growing mass",
  small_stable: "Small, soft, stable mass",
  none: "None / No symptom reported",
};

export function getFormattedResponses(
  answers?: Record<string, any> | null,
  gender?: string | null
): FormattedQuestionResponse[] {
  if (!answers || Object.keys(answers).length === 0) {
    return [];
  }

  const isMale =
    gender?.toUpperCase() === "MEN" ||
    gender?.toUpperCase() === "MALE";

  const primaryMap = isMale ? menQuestionMap : womenQuestionMap;
  const fallbackMap = isMale ? womenQuestionMap : menQuestionMap;

  const pointsMap = mapAnswersToPoints(answers);

  const responses: FormattedQuestionResponse[] = [];

  for (const [rawKey, rawVal] of Object.entries(answers)) {
    // Normalize key (e.g. "q9_10" -> "q9q10")
    const cleanKey = rawKey.toLowerCase().trim();
    const lookupKey = cleanKey === "q9_10" ? "q9q10" : cleanKey;

    const meta = primaryMap.get(lookupKey) || fallbackMap.get(lookupKey);
    const score = pointsMap[cleanKey] ?? pointsMap[lookupKey] ?? 0;

    // Format question number / label
    const questionMatch = cleanKey.match(/^q(\d+.*)$/i);
    const questionNumber = questionMatch
      ? `Q${questionMatch[1].toUpperCase()}`
      : cleanKey.replace(/_/g, " ").toUpperCase();

    const questionText = meta?.text || cleanKey.replace(/_/g, " ");

    // Determine category
    const category = meta?.set || (score >= 5 ? "S1" : score >= 2 ? "S2" : "S3");
    let categoryLabel = "General Risk & Lifestyle";
    if (category === "S1") categoryLabel = "Red Flag Clinical Symptom";
    else if (category === "S2") categoryLabel = "Constitutional / Local Sign";

    // Format Answer output
    let answerLabel = "Not answered";
    if (typeof rawVal === "boolean") {
      answerLabel = rawVal ? "Yes" : "No";
    } else if (rawVal !== null && rawVal !== undefined) {
      const valStr = String(rawVal).trim();
      const valLower = valStr.toLowerCase();

      if (meta?.options && meta.options[valStr]) {
        answerLabel = meta.options[valStr];
      } else if (LEGACY_SLUG_LABELS[valLower]) {
        answerLabel = LEGACY_SLUG_LABELS[valLower];
      } else if (valStr === "0" || valLower === "none") {
        answerLabel = "None / No symptom reported";
      } else {
        // Humanize string
        answerLabel = valStr.replace(/_/g, " ");
      }
    }

    // Determine clinical severity
    const isZero =
      score === 0 &&
      (rawVal === 0 ||
        rawVal === "0" ||
        rawVal === false ||
        String(rawVal).toLowerCase() === "none");

    let severity: "HIGH" | "MEDIUM" | "LOW" | "NORMAL" = "NORMAL";
    let isAbnormal = false;

    if (!isZero && (score >= 5 || (category === "S1" && score > 0))) {
      severity = "HIGH";
      isAbnormal = true;
    } else if (!isZero && score >= 2) {
      severity = "MEDIUM";
      isAbnormal = true;
    } else if (!isZero && score > 0) {
      severity = "LOW";
      isAbnormal = true;
    } else if (typeof rawVal === "boolean" && rawVal) {
      severity = "MEDIUM";
      isAbnormal = true;
    }

    responses.push({
      questionId: cleanKey,
      questionNumber,
      questionText,
      category,
      categoryLabel,
      answerRaw: rawVal,
      answerLabel,
      score,
      severity,
      isAbnormal,
    });
  }

  // Sort: High severity first, then Medium, Low, and finally Normal/Negative
  const severityRank = {
    HIGH: 0,
    MEDIUM: 1,
    LOW: 2,
    NORMAL: 3,
  };

  return responses.sort((a, b) => {
    const rankDiff = severityRank[a.severity] - severityRank[b.severity];
    if (rankDiff !== 0) return rankDiff;
    return b.score - a.score;
  });
}

