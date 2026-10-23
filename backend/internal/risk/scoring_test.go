package risk_test

import (
	"slices"
	"testing"

	"healcancer/backend/internal/risk"
)

func TestRiskScoring_TableDrivenOverrides(t *testing.T) {
	tests := []struct {
		name              string
		gender            string
		points            map[string]int
		expectedBucket    risk.RiskBucket
		expectedOverride  bool
		expectedReasonSub string
	}{
		{
			name:              "OV1: Post-menopausal bleeding in women (q2 >= 8)",
			gender:            "WOMEN",
			points:            map[string]int{"q2": 8},
			expectedBucket:    risk.BucketHigh,
			expectedOverride:  true,
			expectedReasonSub: "Post-menopausal or post-coital bleeding (OV1).",
		},
		{
			name:              "OV1 Boundary: q2 in MEN is ignored",
			gender:            "MEN",
			points:            map[string]int{"q2": 8},
			expectedBucket:    risk.BucketNone,
			expectedOverride:  false,
			expectedReasonSub: "",
		},
		{
			name:              "OV2: Repeated or multi-site blood detected (q3 >= 6)",
			gender:            "MEN",
			points:            map[string]int{"q3": 6},
			expectedBucket:    risk.BucketHigh,
			expectedOverride:  true,
			expectedReasonSub: "Repeated or multi-site blood detected (OV2).",
		},
		{
			name:              "OV3: Severe breast lump/swelling (q1 >= 8)",
			gender:            "WOMEN",
			points:            map[string]int{"q1": 8},
			expectedBucket:    risk.BucketHigh,
			expectedOverride:  true,
			expectedReasonSub: "Severe breast lump/swelling characteristics detected (OV3).",
		},
		{
			name:              "OV4: Progressive worsening of bowel or swallowing (q7 >= 5)",
			gender:            "MEN",
			points:            map[string]int{"q7": 5},
			expectedBucket:    risk.BucketHigh,
			expectedOverride:  true,
			expectedReasonSub: "Progressive worsening of bowel or swallowing habits (OV4).",
		},
		{
			name:              "OV5: High-risk oral ulcer pattern (q4 >= 6)",
			gender:            "MEN",
			points:            map[string]int{"q4": 6},
			expectedBucket:    risk.BucketHigh,
			expectedOverride:  true,
			expectedReasonSub: "High-risk oral ulcer pattern (OV5).",
		},
		{
			name:              "OV6: Gynecological malignancy pattern (q6 >= 4 && q2 >= 5, WOMEN)",
			gender:            "WOMEN",
			points:            map[string]int{"q6": 4, "q2": 5},
			expectedBucket:    risk.BucketHigh,
			expectedOverride:  true,
			expectedReasonSub: "Gynecological malignancy pattern detected (OV6).",
		},
		{
			name:              "OV6 Boundary: Gynecological pattern in MEN is not triggered (q2 ignored)",
			gender:            "MEN",
			points:            map[string]int{"q6": 4, "q2": 5},
			expectedBucket:    risk.BucketMedium, // q6=4 falls into MEDIUM (S2=4 >= 3)
			expectedOverride:  false,
			expectedReasonSub: "",
		},
		{
			name:              "OV7: Systemic malignancy pattern (q5 >= 3 && q14 >= 4 && S1 > 0)",
			gender:            "MEN",
			points:            map[string]int{"q5": 3, "q14": 4, "q1": 1}, // q1=1 gives S1 > 0
			expectedBucket:    risk.BucketHigh,
			expectedOverride:  true,
			expectedReasonSub: "Systemic malignancy pattern (OV7).",
		},
		{
			name:              "OV7 Boundary: q5 >= 3 && q14 >= 4 but S1 == 0 does NOT trigger OV7",
			gender:            "MEN",
			points:            map[string]int{"q5": 3, "q14": 4},
			expectedBucket:    risk.BucketMedium, // S2 = 7 >= 3 -> MEDIUM
			expectedOverride:  false,
			expectedReasonSub: "",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			res := risk.CalculateUnifiedRisk(risk.ScoringInput{
				Gender: tt.gender,
				Age:    45,
				Points: tt.points,
			})

			if res.Bucket != tt.expectedBucket {
				t.Errorf("expected bucket %s, got %s", tt.expectedBucket, res.Bucket)
			}
			if res.OverrideTriggered != tt.expectedOverride {
				t.Errorf("expected overrideTriggered=%v, got %v", tt.expectedOverride, res.OverrideTriggered)
			}
			if tt.expectedReasonSub != "" {
				found := false
				for _, r := range res.Reasons {
					if r == tt.expectedReasonSub {
						found = true
						break
					}
				}
				if !found {
					t.Errorf("expected reason %q in %v", tt.expectedReasonSub, res.Reasons)
				}
			}
		})
	}
}

func TestRiskScoring_MultipliersAndFlags(t *testing.T) {
	t.Run("Multiplier M1: Strong family history with active symptoms (+6 to S3)", func(t *testing.T) {
		// q11 = 4, S1 = q1 = 1 > 0 -> M1 triggers (+6 to S3)
		// S1 = 1, S2 = 0, S3Base = q11(4) = 4, m1Effect = 6 -> S3 = 10 -> total = 11
		res := risk.CalculateUnifiedRisk(risk.ScoringInput{
			Gender: "MEN",
			Age:    40,
			Points: map[string]int{"q11": 4, "q1": 1},
		})

		if res.Score != 11 {
			t.Errorf("expected score 11 (including +6 M1 bonus), got %d", res.Score)
		}
		hasM1Reason := false
		for _, r := range res.Reasons {
			if r == "Bonus: Strong family history with active symptoms (+6 to S3)." {
				hasM1Reason = true
				break
			}
		}
		if !hasM1Reason {
			t.Errorf("missing M1 reason, got %v", res.Reasons)
		}
	})

	t.Run("Multiplier M2: Tobacco use with oral lesions (+4 to S3)", func(t *testing.T) {
		// q12 = 4, q4 = 2 > 0 -> M2 triggers (+4 to S3)
		// S1 = 0, S2 = q4(2) = 2, S3Base = q12(4) = 4, m2Effect = 4 -> S3 = 8 -> total = 10
		res := risk.CalculateUnifiedRisk(risk.ScoringInput{
			Gender: "MEN",
			Age:    50,
			Points: map[string]int{"q12": 4, "q4": 2},
		})

		if res.Score != 10 {
			t.Errorf("expected score 10 (including +4 M2 bonus), got %d", res.Score)
		}
		hasM2Reason := false
		for _, r := range res.Reasons {
			if r == "Bonus: Tobacco use with oral lesions (+4 to S3)." {
				hasM2Reason = true
				break
			}
		}
		if !hasM2Reason {
			t.Errorf("missing M2 reason, got %v", res.Reasons)
		}
	})

	t.Run("Flag: Urgent screening and investigation recommended", func(t *testing.T) {
		// q9q10 >= 3 and S1 >= 5
		// q9q10 = 3, q1 = 5 (S1 = 5)
		res := risk.CalculateUnifiedRisk(risk.ScoringInput{
			Gender: "MEN",
			Age:    60,
			Points: map[string]int{"q9_10": 3, "q1": 5},
		})

		if !slices.Contains(res.Flags, "URGENT_SCREENING_AND_INVESTIGATION") {
			t.Errorf("expected URGENT_SCREENING_AND_INVESTIGATION in flags, got %v", res.Flags)
		}
	})
}

func TestRiskScoring_BoundaryThresholds(t *testing.T) {
	tests := []struct {
		name           string
		points         map[string]int
		expectedBucket risk.RiskBucket
		expectedScore  int
	}{
		{
			name:           "Score 0 -> Bucket NONE",
			points:         map[string]int{},
			expectedBucket: risk.BucketNone,
			expectedScore:  0,
		},
		{
			name:           "Score 1 (S3 only) -> Bucket LOW",
			points:         map[string]int{"q8": 1},
			expectedBucket: risk.BucketLow,
			expectedScore:  1,
		},
		{
			name:           "Score 5 (S3 only) -> Bucket LOW",
			points:         map[string]int{"q8": 3, "q11": 2}, // S3=5, S1=0, S2=0
			expectedBucket: risk.BucketLow,
			expectedScore:  5,
		},
		{
			name:           "Score 6 (S3 only) -> Bucket MEDIUM (TOTAL >= 6)",
			points:         map[string]int{"q8": 3, "q11": 3}, // S3=6, S1=0, S2=0
			expectedBucket: risk.BucketMedium,
			expectedScore:  6,
		},
		{
			name:           "Score 11 (S3 only) -> Bucket MEDIUM (TOTAL < 12)",
			points:         map[string]int{"q8": 4, "q11": 3, "q12": 4}, // S3=11
			expectedBucket: risk.BucketMedium,
			expectedScore:  11,
		},
		{
			name:           "Score 12 (S3 only) -> Bucket MEDIUM (TOTAL >= 12)",
			points:         map[string]int{"q8": 4, "q9_10": 1, "q11": 3, "q12": 4}, // S3=12
			expectedBucket: risk.BucketMedium,
			expectedScore:  12,
		},
		{
			name:           "Score 17 (S3 only) -> Bucket MEDIUM (TOTAL < 18)",
			points:         map[string]int{"q8": 5, "q9_10": 4, "q11": 4, "q12": 4}, // S3=17
			expectedBucket: risk.BucketMedium,
			expectedScore:  17,
		},
		{
			name:           "Score 18 (S3 only) -> Bucket HIGH (TOTAL >= 18)",
			points:         map[string]int{"q8": 6, "q9_10": 4, "q11": 4, "q12": 4}, // S3=18
			expectedBucket: risk.BucketHigh,
			expectedScore:  18,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			res := risk.CalculateUnifiedRisk(risk.ScoringInput{
				Gender: "MEN",
				Age:    45,
				Points: tt.points,
			})
			if res.Score != tt.expectedScore {
				t.Errorf("expected score %d, got %d", tt.expectedScore, res.Score)
			}
			if res.Bucket != tt.expectedBucket {
				t.Errorf("expected bucket %s, got %s", tt.expectedBucket, res.Bucket)
			}
		})
	}
}
