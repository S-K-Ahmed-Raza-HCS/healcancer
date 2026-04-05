# RiskForm Component

The RiskForm is a multi-step form that guides users through a cancer risk self-assessment.

### New Fields (Q13–Q16)

The form now supports multi-choice questions with the following answer types:

```typescript
type RiskAnswer =
  | 'significant_loss'
  | 'mild_loss'
  | 'severe_persistent'
  | 'moderate'
  | 'visible_repeated'
  | 'occasional'
  | 'hard_growing'
  | 'small_stable'
  | 'no'
```

### UI Behavior
- **Dynamic Rendering**: If a question has `options`, the form renders a vertical list of selection buttons with transition effects.
- **Urgent Highlight**: Answers mapped to "URGENT" risk triggers (e.g., significant loss, visible bleeding) are highlighted internally in the scoring engine.
- **Tooltips**: Future enhancement includes tooltips for clinical terms.
- **Progress Tracking**: Real-time progress bar reflecting 16 clinical questions.
