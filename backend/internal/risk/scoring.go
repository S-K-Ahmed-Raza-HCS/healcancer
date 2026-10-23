package risk

import (
	"sort"
)

type RiskBucket string

const (
	BucketNone   RiskBucket = "NONE"
	BucketLow    RiskBucket = "LOW"
	BucketMedium RiskBucket = "MEDIUM"
	BucketHigh   RiskBucket = "HIGH"
)

var RecommendedActions = map[RiskBucket]string{
	BucketHigh:   "Refer to oncology / specialist within 48-72 hours",
	BucketMedium: "Investigate within 1-2 weeks",
	BucketLow:    "Lifestyle + screening + recall",
	BucketNone:   "Routine screening",
}

type ScoringInput struct {
	Gender string         `json:"gender"` // "MEN" or "WOMEN"
	Age    int            `json:"age"`
	Points map[string]int `json:"points"`
}

type ScoringResult struct {
	Score              int        `json:"score"`
	Bucket             RiskBucket `json:"bucket"`
	Reasons            []string   `json:"reasons"`
	OverrideTriggered  bool       `json:"overrideTriggered"`
	Flags              []string   `json:"flags"`
	TriggerQuestionIDs []string   `json:"triggerQuestionIds"`
	RecommendedAction  string     `json:"recommendedAction"`
}

// MapAnswersToPoints converts raw question answers (strings or numeric values) into standardized risk points.
func MapAnswersToPoints(answers map[string]any) map[string]int {
	points := make(map[string]int)

	// Direct numeric pass-through
	for k, v := range answers {
		switch num := v.(type) {
		case float64:
			points[k] = int(num)
		case int:
			points[k] = num
		}
	}

	getString := func(k string) string {
		if s, ok := answers[k].(string); ok {
			return s
		}
		return ""
	}

	// Q1 - Lump
	if _, ok := points["q1"]; !ok {
		q1 := getString("q1")
		if q1 == "hard_painless_growing" || q1 == "hard_painless_growing_skin" {
			points["q1"] = 8
		} else if q1 == "hard_stable" {
			points["q1"] = 5
		} else if q1 == "soft_tender" {
			points["q1"] = 2
		} else {
			points["q1"] = 0
		}
	}

	// Q2 - Vaginal Bleeding (Female Only)
	if _, ok := points["q2"]; !ok {
		q2 := getString("q2")
		if q2 == "post_meno_coital" {
			points["q2"] = 8
		} else if q2 == "heavy_recurrent" {
			points["q2"] = 5
		} else if q2 == "irregular_occasional" {
			points["q2"] = 2
		} else {
			points["q2"] = 0
		}
	}

	// Q3 - Blood
	if _, ok := points["q3"]; !ok {
		q3 := getString("q3")
		if q3 == "multiple_repeated" {
			points["q3"] = 8
		} else if q3 == "single_repeated" {
			points["q3"] = 6
		} else if q3 == "occasional" {
			points["q3"] = 3
		} else {
			points["q3"] = 0
		}
	}

	// Q4 - Mouth Ulcer
	if _, ok := points["q4"]; !ok {
		q4 := getString("q4")
		if q4 == "ulcer_tobacco_swallow" {
			points["q4"] = 6
		} else if q4 == "ulcer_tobacco" {
			points["q4"] = 4
		} else if q4 == "ulcer_only" {
			points["q4"] = 2
		} else {
			points["q4"] = 0
		}
	}

	// Q6 - Abdominal / Pelvic
	if _, ok := points["q6"]; !ok {
		q6 := getString("q6")
		if q6 == "daily_2w" {
			points["q6"] = 4
		} else if q6 == "occasional_2w" {
			points["q6"] = 2
		} else {
			points["q6"] = 0
		}
	}

	// Q7 - Bowel / Swallowing
	if _, ok := points["q7"]; !ok {
		q7 := getString("q7")
		if q7 == "progressive" {
			points["q7"] = 5
		} else if q7 == "persistent" {
			points["q7"] = 3
		} else if q7 == "occasional" {
			points["q7"] = 1
		} else {
			points["q7"] = 0
		}
	}

	// Q5 - Weight loss / fatigue
	if _, ok := points["q5"]; !ok {
		q5 := getString("q5")
		if q5 == "loss_fatigue" {
			points["q5"] = 5
			if _, exists := points["q13"]; !exists {
				points["q13"] = 4
			}
			if _, exists := points["q14"]; !exists {
				points["q14"] = 4
			}
		} else if q5 == "loss_only" {
			points["q5"] = 3
			if _, exists := points["q13"]; !exists {
				points["q13"] = 4
			}
		} else if q5 == "mild" {
			points["q5"] = 1
			if _, exists := points["q13"]; !exists {
				points["q13"] = 2
			}
			if _, exists := points["q14"]; !exists {
				points["q14"] = 2
			}
		} else {
			points["q5"] = 0
		}
	}

	// Q8 - Skin mole
	if _, ok := points["q8"]; !ok {
		q8 := getString("q8")
		if q8 == "abcde_signs" {
			points["q8"] = 4
		} else if q8 == "minor_change" {
			points["q8"] = 2
		} else {
			points["q8"] = 0
		}
	}

	// Q11 - Family history
	if _, ok := points["q11"]; !ok {
		q11 := getString("q11")
		if q11 == "strong_genetic" {
			points["q11"] = 4
		} else if q11 == "first_degree" {
			points["q11"] = 2
		} else if q11 == "second_degree" {
			points["q11"] = 1
		} else {
			points["q11"] = 0
		}
	}

	// Q12 - Tobacco / Alcohol
	if _, ok := points["q12"]; !ok {
		q12 := getString("q12")
		if q12 == "heavy" {
			points["q12"] = 4
		} else if q12 == "moderate" {
			points["q12"] = 3
		} else if q12 == "past" {
			points["q12"] = 1
		} else {
			points["q12"] = 0
		}
	}

	// Q9_10 / Q9q10 - Screening
	if _, ok1 := points["q9_10"]; !ok1 {
		if _, ok2 := points["q9q10"]; !ok2 {
			q9_10 := getString("q9_10")
			if q9_10 == "" {
				q9_10 = getString("q9q10")
			}
			if q9_10 == "never_overdue" {
				points["q9_10"] = 3
			} else if q9_10 == "one_test" {
				points["q9_10"] = 1
			} else {
				points["q9_10"] = 0
			}
		}
	}

	// Q15 - Unusual bleeding
	if _, ok := points["q15"]; !ok {
		q15 := getString("q15")
		if q15 == "visible_repeated" {
			points["q15"] = 4
		} else if q15 == "occasional" {
			points["q15"] = 2
		} else {
			points["q15"] = 0
		}
	}

	// Q16 - Persistent lump
	if _, ok := points["q16"]; !ok {
		q16 := getString("q16")
		if q16 == "hard_growing" {
			points["q16"] = 4
		} else if q16 == "small_stable" {
			points["q16"] = 2
		} else {
			points["q16"] = 0
		}
	}

	return points
}

// CalculateUnifiedRisk executes the official cancer risk scoring algorithm.
func CalculateUnifiedRisk(input ScoringInput) ScoringResult {
	gender := input.Gender
	points := input.Points
	isFemale := gender == "WOMEN"

	getPoints := func(id string) int {
		return points[id]
	}

	q1 := getPoints("q1")
	q2 := 0
	if isFemale {
		q2 = getPoints("q2")
	}
	q3 := getPoints("q3")
	q4 := getPoints("q4")
	q5 := getPoints("q5")
	q6 := getPoints("q6")
	q7 := getPoints("q7")
	q8 := getPoints("q8")
	q9q10 := getPoints("q9q10")
	if q9q10 == 0 {
		q9q10 = getPoints("q9_10")
	}
	q11 := getPoints("q11")
	q12 := getPoints("q12")
	q13 := getPoints("q13")
	q14 := getPoints("q14")
	q15 := getPoints("q15")
	q16 := getPoints("q16")

	// Sets Calculation
	S1 := q1 + q2 + q3 + q15 + q16
	S2 := q4 + q5 + q6 + q7 + q13 + q14
	S3Base := q8 + q9q10 + q11 + q12

	var reasons []string
	var flags []string
	overrideTriggered := false

	// Multipliers
	m1Effect := 0
	if q11 >= 4 && (S1 > 0 || S2 > 3) {
		m1Effect = 6
		reasons = append(reasons, "Bonus: Strong family history with active symptoms (+6 to S3).")
	}

	m2Effect := 0
	if q12 >= 4 && q4 > 0 {
		m2Effect = 4
		reasons = append(reasons, "Bonus: Tobacco use with oral lesions (+4 to S3).")
	}

	S3 := S3Base + m1Effect + m2Effect
	total := S1 + S2 + S3

	// Investigation flag
	if q9q10 >= 3 && (S1 >= 5 || S2 >= 5) {
		flags = append(flags, "URGENT_SCREENING_AND_INVESTIGATION")
		reasons = append(reasons, "Flag: Urgent screening and investigation recommended.")
	}

	// Overrides
	if q2 >= 8 {
		overrideTriggered = true
		reasons = append(reasons, "Post-menopausal or post-coital bleeding (OV1).")
	}
	if q3 >= 6 {
		overrideTriggered = true
		reasons = append(reasons, "Repeated or multi-site blood detected (OV2).")
	}
	if q1 >= 8 {
		overrideTriggered = true
		reasons = append(reasons, "Severe breast lump/swelling characteristics detected (OV3).")
	}
	if q7 >= 5 {
		overrideTriggered = true
		reasons = append(reasons, "Progressive worsening of bowel or swallowing habits (OV4).")
	}
	if q4 >= 6 {
		overrideTriggered = true
		reasons = append(reasons, "High-risk oral ulcer pattern (OV5).")
	}
	if q6 >= 4 && q2 >= 5 {
		overrideTriggered = true
		reasons = append(reasons, "Gynecological malignancy pattern detected (OV6).")
	}
	if q5 >= 3 && q14 >= 4 && S1 > 0 {
		overrideTriggered = true
		reasons = append(reasons, "Systemic malignancy pattern (OV7).")
	}

	// Thresholds
	bucket := BucketNone
	if overrideTriggered {
		bucket = BucketHigh
	} else if S1 >= 8 || (S1 >= 5 && S2 >= 6) || total >= 18 {
		bucket = BucketHigh
	} else if S2 >= 8 || (S2 >= 5 && S3 >= 4) || total >= 12 || S2 >= 3 || (S2 >= 2 && S3 >= 3) || total >= 6 {
		bucket = BucketMedium
	} else if total > 0 {
		bucket = BucketLow
	}

	// Trigger questions: points >= 4
	var triggerQuestionIDs []string
	for k, v := range points {
		if v >= 4 {
			triggerQuestionIDs = append(triggerQuestionIDs, k)
		}
	}
	sort.Strings(triggerQuestionIDs)

	if reasons == nil {
		reasons = []string{}
	}
	if flags == nil {
		flags = []string{}
	}
	if triggerQuestionIDs == nil {
		triggerQuestionIDs = []string{}
	}

	return ScoringResult{
		Score:              total,
		Bucket:             bucket,
		Reasons:            reasons,
		OverrideTriggered:  overrideTriggered,
		Flags:              flags,
		TriggerQuestionIDs: triggerQuestionIDs,
		RecommendedAction:  RecommendedActions[bucket],
	}
}
