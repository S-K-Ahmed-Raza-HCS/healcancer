# Unified Risk Scoring Engine Documentation (v4_final_unified)

This document is the **final source of truth** for the Heal-cancer risk assessment logic.

## 1. Evaluation Flow
The engine processes assessments in the following sequence:
1.  **Filter Questions**: Based on `user.gender`.
2.  **Validate Answers**: Ensure required responses are present.
3.  **Calculate Question Scores**: Map answers to specific **Base Points** (see Section 2).
4.  **Calculate Set Scores**: Sum points for questions within each set.
5.  **Apply Overrides**: Check for critical conditions that mandate a **HIGH** risk level.
6.  **Apply Multipliers**: Add bonus points for synergistic combinations.
7.  **Compute Total**: `Final Score = Sum(Question Points) + Sum(Bonus Points)`.
8.  **Assign Risk Level**: Determine final level based on prioritized thresholds.

---

## 2. Base Point Table (Deterministic Scoring)

### 🟥 Set 1: Primary Red-Flag Symptoms
| ID | Symptom | Answer Description | Points |
| :--- | :--- | :--- | :--- |
| **Q1** | Lump / Swelling | Hard, painless, growing + skin change/discharge | **8** |
| | | Hard or painless, stable | **5** |
| | | Soft, tender | **2** |
| | | None | **0** |
| **Q2** | Vaginal Bleeding (F) | Post-menopausal / post-coital | **8** |
| | | Heavy / recurrent | **5** |
| | | Irregular / occasional | **2** |
| | | None | **0** |
| **Q3** | Blood (Cough/Stool/Urine) | Multiple sites + repeated | **8** |
| | | Single site repeated | **6** |
| | | Occasional | **3** |
| | | None | **0** |
| **Q4** | Mouth Ulcer | >3 weeks + tobacco + swallowing issue | **6** |
| | | >3 weeks + tobacco | **4** |
| | | >3 weeks only | **2** |
| | | None | **0** |
| **Q6** | Abdominal / Pelvic | Daily >2 weeks | **4** |
| | | Occasional >2 weeks | **2** |
| | | None | **0** |
| **Q7** | Bowel / Swallowing | Progressive (worsening) | **5** |
| | | Persistent | **3** |
| | | Occasional | **1** |
| | | None | **0** |

### 🟨 Set 2: Systemic Symptoms
| ID | Symptom | Answer Description | Points |
| :--- | :--- | :--- | :--- |
| **Q5** | Weight Loss / Fatigue | >5kg + severe fatigue | **5** |
| | | >5kg loss | **3** |
| | | Mild | **1** |
| | | None | **0** |
| **Q13** | Weight Loss (Child) | >5kg | **4** |
| | | <5kg | **2** |
| | | None | **0** |
| **Q14** | Fatigue (Child) | Severe | **4** |
| | | Moderate | **2** |
| | | None | **0** |
| **Q8** | Skin Mole | Multiple ABCDE signs | **4** |
| | | Minor change | **2** |
| | | None | **0** |

### 🟩 Set 3: Risk Factors & Screening
| ID | Factor | Answer Description | Points |
| :--- | :--- | :--- | :--- |
| **Q11** | Family History | Strong genetic / early onset | **4** |
| | | First-degree relative | **2** |
| | | Second-degree relative | **1** |
| | | None | **0** |
| **Q12** | Tobacco / Alcohol | Heavy use | **4** |
| | | Moderate use | **3** |
| | | Past use | **1** |
| | | None | **0** |
| **Q9_10**| Screening Gap | Never screened OR >3 years | **3** |
| | | One test done | **1** |
| | | Up-to-date | **0** |

---

## 3. Set Calculation
Sets are the simple **sum of points** for all questions included:
- `Set1 = Q1 + Q2 + Q3 + Q4 + Q6 + Q7`
- `Set2 = Q5 + Q8 + Q13 + Q14`
- `Set3 = Q11 + Q12 + Q9_10`

---

## 4. Risk Overrides (Immediate HIGH Risk)
Overrides trigger **HIGH** risk regardless of total score.

| ID | Condition | Reason | Applicable To |
| :--- | :--- | :--- | :--- |
| **O1** | `Q3 >= 6` | Repeated blood (multi-site) | All |
| **O2** | `Q1 = 8` | Severe lump | All |
| **O3** | `Q7 = 5` | Progressive swallowing issue | All |
| **O4** | `Q4 = 6` | Oral ulcer high-risk | All |
| **O5** | `Q6 >= 4 AND Q2 >= 5` | Gynecological malignancy pattern | Female |
| **O6** | `(Q5 >= 5 OR Q13 >= 4 OR Q14 >= 4) AND Set1 >= 5` | Systemic malignancy pattern | All |
| **O7** | `Q2 = 8` | Post-menopausal bleeding | Female |

---

## 5. Multipliers & Flags
| ID | Condition | Result | Reason |
| :--- | :--- | :--- | :--- |
| **M1** | `Q11 = 4 AND (Set1 > 0 OR Set2 > 0)` | **+6 Points** | Family history + symptoms |
| **M2** | `Q12 = 4 AND Q4 > 0` | **+4 Points** | Tobacco + oral lesion synergy |
| **M3** | `Q9_10 = 3 AND active_symptoms >= 5` | **Investigation Flag** | Screening gap + multiple symptoms |

---

## 6. Thresholds (Priority 1 = Highest)
| Priority | Condition | Result | Action |
| :--- | :--- | :--- | :--- |
| 1 | `override_triggered = true` | **HIGH** | Refer within 48-72 hrs |
| 2 | `Set1 >= 8` | **HIGH** | Immediate referral |
| 3 | `Set1 >= 5 AND Set2 >= 6` | **HIGH** | Immediate referral |
| 4 | `total_score >= 18` | **HIGH** | Immediate referral |
| 5 | `Set2 >= 8` | **MEDIUM** | GP Consultation |
| 6 | `Set2 >= 5 AND Set3 >= 4` | **MEDIUM** | GP Consultation |
| 7 | `total_score >= 12` | **MEDIUM** | GP Consultation |
| 8 | `total_score >= 6` | **MEDIUM** | Monitor / GP Check |
| 9 | `Set3 > 0 AND Set1 = 0 AND Set2 = 0` | **LOW** | Routine Screening |
| 10 | `total_score = 0` | **NONE** | No Action |

---

## 7. Metrics
- **`active_symptoms`**: `count(Q1–Q8, Q13, Q14 where points > 0)`
