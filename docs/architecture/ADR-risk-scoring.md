# Architecture Decision Record (ADR): Risk Scoring Enhancement

## Status: Accepted

## Context
The risk assessment engine was previously based on 12 simple boolean questions. To improve early detection of cancer, more granular clinical indicators are required.

## ADR: Extended Oncology Risk Signals (v2)

### Decision
Added 4 new clinical indicators:
- Weight loss
- Fatigue
- Bleeding
- Lump detection

These are now implemented as multi-choice questions (q13-q16) with weighted scoring and URGENT override rules.

### Rationale
These are globally accepted early cancer warning signs (RED FLAGS). By allowing patients to specify the severity (e.g., significant vs. mild weight loss), the engine can more accurately triage urgent cases.

### Impact
- Improves early detection
- Enhances triage accuracy
- Extensible Question-Option design in the frontend and backend.
- Supports both simple boolean and multi-choice logic.
