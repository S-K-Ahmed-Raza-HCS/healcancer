# Risk Assessment API

The Risk Assessment engine classifies patients into risk buckets based on a series of clinical questions and demographic factors.

## Risk Buckets

- **URGENT**: Immediate clinical consultation recommended.
- **HIGH**: High suspicion, further investigation required.
- **MEDIUM**: Moderate risk, monitoring or screening recommended.
- **LOW**: Low risk, routine checks.

## Risk Calculation

The engine uses a combination of point-based scoring and override rules.

### Additional Risk Questions (13–16)

| ID | Question | Risk Trigger |
|----|---------|-------------|
| 13 | Unexplained weight loss | URGENT if significant |
| 14 | Persistent fatigue | MEDIUM |
| 15 | Unusual bleeding | URGENT |
| 16 | Lump or mass | URGENT |

#### Override Rules Added
- Visible bleeding → URGENT
- Growing lump → URGENT
- Significant weight loss → URGENT
